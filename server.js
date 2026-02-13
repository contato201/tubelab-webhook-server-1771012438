const express = require('express');
const crypto = require('crypto');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

// Armazenamento em memória
const scanResults = {};
const webhookLogs = [];

// ============================================
// WEBHOOK ENDPOINT - Recebe notificações da TubeLab
// ============================================
app.post('/webhooks/tubelab', (req, res) => {
  try {
    const signature = req.headers['x-tubelab-signature-256'];
    const secret = process.env.TUBELAB_WEBHOOK_SECRET;
    
    // Validar assinatura
    if (signature && secret) {
      const expectedSignature = 'sha256=' + crypto
        .createHmac('sha256', secret)
        .update(JSON.stringify(req.body), 'utf8')
        .digest('hex');
      
      if (signature !== expectedSignature) {
        console.log('❌ Assinatura inválida');
        return res.status(401).json({ error: 'Unauthorized' });
      }
    }
    
    const { type, data, time } = req.body;
    
    console.log(`\n📨 Webhook recebido: ${type}`);
    console.log(`   Scan ID: ${data.id}`);
    console.log(`   Status: ${data.status}`);
    
    webhookLogs.push({
      timestamp: new Date(),
      type,
      scanId: data.id,
      status: data.status
    });
    
    if (type === 'ProcessStatus') {
      switch (data.status) {
        case 'Running':
          console.log('⏳ Scan em progresso...');
          scanResults[data.id] = {
            id: data.id,
            status: 'running',
            startedAt: time,
            updatedAt: time
          };
          break;
          
        case 'Completed':
          console.log('✅ Scan completado!');
          scanResults[data.id] = {
            id: data.id,
            status: 'completed',
            completedAt: data.endedAt,
            updatedAt: time,
            readyToFetch: true
          };
          break;
          
        case 'Failed':
          console.log('❌ Scan falhou');
          scanResults[data.id] = {
            id: data.id,
            status: 'failed',
            failedAt: data.endedAt,
            updatedAt: time
          };
          break;
      }
    }
    
    res.status(200).json({ 
      received: true,
      scanId: data.id
    });
    
  } catch (error) {
    console.error('❌ Erro:', error);
    res.status(500).json({ error: 'Erro ao processar webhook' });
  }
});

// ============================================
// ENDPOINTS PARA LOVABLE CONSULTAR
// ============================================

app.get('/scans/:scanId', (req, res) => {
  const { scanId } = req.params;
  
  if (scanResults[scanId]) {
    res.json(scanResults[scanId]);
  } else {
    res.status(404).json({ error: 'Scan não encontrado' });
  }
});

app.get('/scans', (req, res) => {
  res.json({
    total: Object.keys(scanResults).length,
    scans: scanResults
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date(),
    scansProcessados: Object.keys(scanResults).length
  });
});

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║   Servidor de Webhook TubeLab + Lovable   ║
╚════════════════════════════════════════════╝

🚀 Servidor rodando em porta: ${PORT}

📍 Endpoints:
   POST   /webhooks/tubelab
   GET    /scans
   GET    /scans/:scanId
   GET    /health
  `);
});
