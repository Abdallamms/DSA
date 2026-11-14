const express = require('express');
const jwt = require('jsonwebtoken'); 
const app = express();

app.use(express.json());

const Segredo_Servidor = "Token";
const Clientes_Permitidos = {
  "sistema_financeiro_id": "senha"
};


app.post('/oauth/token', (req, res) => {
  const { cliente_id, cliente_informação, Tipo_Permissão } = req.body;

  if (Tipo_Permissão !== 'Credencial_Cliente') {
    return res.status(400).json({ error: 'Permissão Inválida' });
  }

  if (!Clientes_Permitidos[cliente_id] || Clientes_Permitidos[cliente_id] !== cliente_informação) {
    return res.status(401).json({ error: 'Credencial_Inválida' });
  }

  const accessToken = jwt.sign({ clienteId: cliente_id, escopo: 'ler_relatorios' },
     Segredo_Servidor, { expiresIn: '1h' });
  res.json({
    access_token: accessToken,
    token_type: 'Bearer',
    expires_in: 3600
  });
});

app.get('/api/dados_protegidos', (req, res) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token não fornecido ou inválido' });
  }

  const token = authHeader.replace('Bearer ', '').replace(/\s+/g, '');

  try {
    const dadosDoToken = jwt.verify(token, Segredo_Servidor);
    
    res.json({
      Mensagem: "Acesso autorizado com sucesso!",
      sistema_conectado: dadosDoToken.clienteId,
      dados: ["Vendas: R$ 50.000", "João Silva: 12"]
    });
  } catch (err) {
    res.status(403).json({ erro: 'Token invalido ou expirado' });
  }
});

app.listen(3000, () => console.log('Servidor rodando na porta 3000'));
