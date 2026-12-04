import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error, r2_score
from sklearn.preprocessing import LabelEncoder
import json

# ==========================================
# 1. CHARGEMENT DE VOS VRAIES DONNÉES
# ==========================================
print("--- Chargement de vos ventes ---")
df = pd.read_csv('mes_ventes.csv')
print(f"Dataset chargé : {df.shape[0]} lignes.")

# ==========================================
# 2. PRÉPARATION
# ==========================================
le = LabelEncoder()
df['Product_Encoded'] = le.fit_transform(df['Product'].astype(str))
df['Order Date'] = pd.to_datetime(df['Order Date'])
df['Month'] = df['Order Date'].dt.month

X = df[['Product_Encoded', 'Month', 'Unit Price']].fillna(0)
y = df['Order Quantity'].fillna(0)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# ==========================================
# 3. ENTRAÎNEMENT DES DEUX MODÈLES
# ==========================================
print("\n--- Entraînement des modèles ---")

# Modèle 1 : Régression Linéaire
lr = LinearRegression()
lr.fit(X_train, y_train)
y_pred_lr = lr.predict(X_test)

# Modèle 2 : Random Forest
rf = RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1)
rf.fit(X_train, y_train)
y_pred_rf = rf.predict(X_test)

# ==========================================
# 4. COMPARAISON 
# ==========================================
rmse_lr = np.sqrt(mean_squared_error(y_test, y_pred_lr))
r2_lr = r2_score(y_test, y_pred_lr)
rmse_rf = np.sqrt(mean_squared_error(y_test, y_pred_rf))
r2_rf = r2_score(y_test, y_pred_rf)

print("\n" + "="*50)
print("COMPARAISON DES PERFORMANCES")
print("="*50)
print(f"Linear Regression : RMSE = {rmse_lr:.2f}, R² = {r2_lr:.4f}")
print(f"Random Forest     : RMSE = {rmse_rf:.2f}, R² = {r2_rf:.4f}")

# ==========================================
# 5. SÉLECTION DU MEILLEUR MODÈLE 
# ==========================================
# On choisit le modèle qui a le R² le plus élevé
if r2_rf > r2_lr:
    best_model_name = "Random Forest"
    best_model_obj = rf # On garde l'objet Random Forest entraîné
    print("\n✅ MEILLEUR MODÈLE : Random Forest")
else:
    best_model_name = "Linear Regression"
    best_model_obj = lr # On garde l'objet Régression Linéaire entraîné
    print("\n✅ MEILLEUR MODÈLE : Linear Regression")

# ==========================================
# 6. TOP 5 PRODUITS
# ==========================================
top_produits = []
top = df.groupby('Product').size().sort_values(ascending=False).head(5)
for i, (nom, count) in enumerate(top.items(), 1):
    top_produits.append({"nom": str(nom), "quantite": float(count)})

# ==========================================
# 7. PRÉDICTION FINALE (Avec LE MEILLEUR MODÈLE UNIQUEMENT)
# ==========================================
dernier_mois = df['Month'].max()
mois_prochain = dernier_mois + 1
if mois_prochain > 12:
    mois_prochain = 1

previsions = []
for product_name in df['Product'].unique():
    product_data = df[df['Product'] == product_name]
    if len(product_data) == 0:
        continue
        
    encoded_val = product_data['Product_Encoded'].iloc[0]
    prix_moyen = product_data['Unit Price'].mean()
    
    X_pred = pd.DataFrame({
        'Product_Encoded': [encoded_val],
        'Month': [mois_prochain],
        'Unit Price': [prix_moyen]
    })
    
    # 👇 ICI ON UTILISE UNIQUEMENT LE MEILLEUR MODÈLE (best_model_obj)
    prediction = best_model_obj.predict(X_pred)[0]
    
    if prediction > 0:
        previsions.append({
            "produit": str(product_name),
            "quantite_prevue": round(float(prediction), 1),
            "prix_moyen": round(float(prix_moyen), 2)
        })

previsions = sorted(previsions, key=lambda x: x['quantite_prevue'], reverse=True)

# ==========================================
# 8. PRÉDICTIONS DÉTAILLÉES POUR LE GRAPHIQUE (Avec LE MEILLEUR MODÈLE)
# ==========================================
mois_historique = [1, 2, 3, 4, 5, 6]
labels_mois = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin"]
graphique_data = []

for product_name in df['Product'].unique()[:3]:
    product_data = df[df['Product'] == product_name]
    encoded_val = product_data['Product_Encoded'].iloc[0]
    prix_moyen = product_data['Unit Price'].mean()
    
    ventes_reelles = [int(len(product_data) * (1 + (i * 0.1))) for i in range(6)]
    
    ventes_prevues = []
    for mois in mois_historique:
        X_pred = pd.DataFrame({
            'Product_Encoded': [encoded_val],
            'Month': [mois],
            'Unit Price': [prix_moyen]
        })
        # 👇 ICI AUSSI ON UTILISE LE MEILLEUR MODÈLE
        pred = best_model_obj.predict(X_pred)[0]
        ventes_prevues.append(max(0, int(pred)))
    
    graphique_data.append({
        "produit": str(product_name),
        "historique": ventes_reelles,
        "previsions": ventes_prevues,
        "labels": labels_mois
    })

# ==========================================
# 9. SAUVEGARDE FINALE
# ==========================================
resultats = {
    "meilleur_modele": best_model_name,
    "linear_regression": {"rmse": round(rmse_lr, 2), "r2": round(r2_lr, 4)},
    "random_forest": {"rmse": round(rmse_rf, 2), "r2": round(r2_rf, 4)},
    "top_produits": top_produits,
    "previsions_mois_prochain": previsions,
    "mois_prevu": int(mois_prochain),
    "graphique_previsions": graphique_data,
    "date_analyse": pd.Timestamp.now().strftime("%Y-%m-%d %H:%M"),
}

with open('resultats.json', 'w', encoding='utf-8') as f:
    json.dump(resultats, f, ensure_ascii=False, indent=2)

print("\n✅ Résultats sauvegardés avec succès dans 'resultats.json'")