const express = require('express');
const {exec, spwan} = require('child_process');
const { 
  startgnb0, stopgnb0, statusgnb0,
  startgnb1, stopgnb1, statusgnb1, 
  startue, stopue, statusue,
  corestart, corestop,
  handover
} = require('../controllers/binaryController');

const binaryRouter = express.Router();

binaryRouter.get('/gnb0/start', startgnb0)
binaryRouter.get('/gnb0/stop', stopgnb0)
binaryRouter.get('/gnb0/status', statusgnb0)

binaryRouter.get('/gnb/start', startgnb0)
binaryRouter.get('/gnb/stop', stopgnb0)
binaryRouter.get('/gnb/status', statusgnb0)

binaryRouter.get('/gnb1/start', startgnb1)
binaryRouter.get('/gnb1/stop', stopgnb1)
binaryRouter.get('/gnb1/status', statusgnb1)


binaryRouter.get('/ue/start', startue)
binaryRouter.get('/ue/stop', stopue)
binaryRouter.get('/ue/status', statusue)

binaryRouter.get('/core/start', corestart)
binaryRouter.get('/core/stop', corestop)

binaryRouter.get('/handover', handover)

module.exports = binaryRouter