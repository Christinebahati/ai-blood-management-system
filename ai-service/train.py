"""
train.py
Trains the blood demand forecasting model from blood_demand.csv
and saves the trained model + label encoder to model.pkl.

Usage:
    python train.py
"""

import pandas as pd
import joblib
from model import train_model

DATA_PATH = 'blood_demand.csv'
MODEL_PATH = 'model.pkl'


def main():
    print(f"Loading training data from {DATA_PATH} ...")
    df = pd.read_csv(DATA_PATH)
    print(f"Loaded {len(df)} rows.")

    print("Training RandomForestRegressor ...")
    model, encoder = train_model(df)

    joblib.dump({'model': model, 'encoder': encoder}, MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")

    # Quick sanity check: feature importances
    importances = dict(zip(
        ['blood_type_encoded', 'day_of_week', 'month', 'is_weekend'],
        model.feature_importances_,
    ))
    print("Feature importances:", importances)


if __name__ == '__main__':
    main()
