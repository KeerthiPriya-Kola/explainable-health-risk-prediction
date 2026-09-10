"""
This script is intended for containerized training runs.

It points to the mounted dataset and model directories inside the Docker environment,
so the service can retrain itself in a consistent deployment context.
"""

import os
from training import train_all_models

DATASET_DIR = os.getenv('DATASET_DIR', '/app/datasets')
MODEL_DIR = os.getenv('MODEL_DIR', '/app/models')

print('retraining with', DATASET_DIR, MODEL_DIR)
metrics = train_all_models(DATASET_DIR, MODEL_DIR)
print(metrics)
