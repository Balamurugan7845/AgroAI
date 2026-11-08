import { Router } from 'express';
import { DatasetsController } from '../controllers/datasets.controller';
import { authenticateToken } from '../middleware/auth';

export const datasetsRouter = Router();

datasetsRouter.use(authenticateToken);

// Agronomic Dataset Ingestion & MLOps Dataset Endpoints
datasetsRouter.get('/', DatasetsController.listDatasets);
datasetsRouter.get('/:id', DatasetsController.getDatasetById);
datasetsRouter.post('/validate-and-upload', DatasetsController.validateAndUpload);
datasetsRouter.post('/gather-from-url', DatasetsController.gatherFromUrl);
datasetsRouter.post('/:id/sync', DatasetsController.syncDataset);
datasetsRouter.post('/sync-all', DatasetsController.syncAllDatasets);
datasetsRouter.post('/:id/train-trigger', DatasetsController.triggerTrain);
datasetsRouter.post('/:id/train-benchmark', DatasetsController.benchmarkAndTrainMultipleAlgorithms);
datasetsRouter.post('/:id/deploy-model', DatasetsController.deployTrainedModel);
