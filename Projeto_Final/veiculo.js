const express = require("express");
const knex = require("knex");
const http_errors = require('http-errors')

const api = express();
api.use(express.json());

const port = 8000

const conn = knex({
    client: "mysql2",
    connection: {
        host: "127.0.0.1",
        user: "root",
        password: "",
        database: "Concessionaria"
    }
});
/* Métodos dos Veículos */
api.post('/veiculos', (req, res, next) => {
    console.log("Headers recebidos:", req.headers['content-type']);
    console.log("Body recebido:", req.body);

    const { id_categoria,nome, marca, cor, ano, capacidade_passageiros, finalidade, valor_diaria, placa} = req.body;

    if ( !id_categoria || !nome || !marca|| !cor|| !ano|| !capacidade_passageiros || !finalidade
        || !valor_diaria || !placa
    ) {
        return res.status(400).json({ erro: "O preenchimento dos campos é obrigatório!" });
    }
    const Placa = placa.toUpperCase();

    conn("Veiculos")
        .where({ placa: Placa })
        .first()
        .then((VeiculoExiste) => {
            if (VeiculoExiste) {
                return res.status(400).json({ erro: "Esta placa já foi cadastrada!" });
            }

            conn("Veiculos")
                .insert({
                    id_categoria: id_categoria,
                    nome: nome,
                    marca:marca,
                    cor:cor,
                    ano:ano,
                    capacidade_passageiros: capacidade_passageiros,
                    finalidade: finalidade,
                    valor_diaria: valor_diaria,
                    placa: Placa
                })
                .then(() => {
                    res.status(201).json({ resposta: "Veículo cadastrado com sucesso!" });
                })
                .catch((err) => {
                    if (err.sqlState === "45000") {
                        return res.status(400).json({ erro: err.sqlMessage });
                    }
                    next(err);
                });
        })
        .catch(next);
});
api.get('/veiculos', (req, res, next) => {
    conn("Veiculos as v")
        .join("categorias as c", "v.id_categoria", "c.id")
        .join("tipo_veiculo as t", "c.id_tipo", "t.id")
        .select(
            "v.id",
            "t.nome as tipo",
            "c.nome as categoria",
            "v.nome",
            "v.marca",
            "v.cor",
            "v.ano",
            "v.capacidade_passageiros",
            "v.finalidade",
            "v.valor_diaria",
            "c.cnh_exigida",
            "v.placa",
            "v.status"
        )
        .then((veiculos) => {
            res.status(200).json(veiculos);
        })
        .catch(next);
});

api.delete('/veiculos/:id', (req, res, next) => {
    const { id } = req.params;

    conn("Veiculos")
        .where({ id: id })
        .first()
        .then((VeiculoExiste) => {
            if (!VeiculoExiste) {
                return res.status(404).json({ erro: "Veículo não encontrado!" });
            }
            conn("Veiculos")
                .where({ id: id })
                .del()
                .then(() => {
                    res.status(200).json({ resposta: "Veículo excluído com sucesso!" });
                })
                .catch(next);
        })
        .catch(next);
});

api.patch('/veiculos/:id', (req, res, next) => {
    const { id } = req.params;
    const dadosAtualizados = req.body;
    if (!dadosAtualizados || Object.keys(dadosAtualizados).length === 0) {
        return res.status(400).json({ erro: "Envie pelo menos um campo para atualizar!" });
    }
    if (dadosAtualizados.placa) {
        dadosAtualizados.placa = dadosAtualizados.placa.toUpperCase();
    }
    conn("Veiculos")
        .where({ id: id })
        .first()
        .then((VeiculoExiste) => {
            if (!VeiculoExiste) {
                return res.status(404).json({ erro: "Veículo não encontrado!" });
            }
            conn("Veiculos")
                .where({ id: id })
                .update(dadosAtualizados)
                .then(() => {
                    res.status(200).json({ resposta: "Veículo atualizado com sucesso!" });
                })
                .catch((err) => {
                    if (err.sqlState === "45000") {
                        return res.status(400).json({ erro: err.sqlMessage });
                    }
                    next(err);
                });
        })
        .catch(next);
});


/* Métodos dos clientes*/
api.post('/clientes', (req, res, next) => {
    const { nome, contato, email, cnh, categoria_habilitacao } = req.body;

    if (!nome || !contato || !email || !cnh || !categoria_habilitacao) {
        return res.status(400).json({ erro: "O preenchimento dos campos é obrigatório!" });
    }

    const CnhFormato = categoria_habilitacao.toUpperCase();

    conn("Clientes")
        .where({ email: email })
        .orWhere({ cnh: cnh })
        .first()
        .then((ClienteExiste) => {
            if (ClienteExiste) {
                return res.status(400).json({ erro: "Este email ou CNH já foi cadastrado!" });
            }

            conn("Clientes")
                .insert({
                    nome: nome,
                    contato: contato,
                    email: email,
                    cnh: cnh,
                    categoria_habilitacao: CnhFormato
                })
                .then(() => {
                    res.status(201).json({ resposta: "Cliente cadastrado com sucesso!" });
                })
                .catch(next);
        })
        .catch(next);
});

api.get('/clientes', (req, res, next) => {
    conn("Clientes")
        .select("*")
        .then((clientes) => {
            res.status(200).json(clientes);
        })
        .catch(next);
});

api.delete('/clientes/:id', (req, res, next) => {
    const { id } = req.params;

    conn("Clientes")
        .where({ id: id })
        .first()
        .then((ClienteExiste) => {
            if (!ClienteExiste) {
                return res.status(404).json({ erro: "Cliente não encontrado!" });
            }
            conn("Clientes")
                .where({ id: id })
                .del()
                .then(() => {
                    res.status(200).json({ resposta: "Cliente removido com sucesso!" });
                })
                .catch(next);
        })
        .catch(next);
});

api.patch('/clientes/:id', (req, res, next) => {
    const { id } = req.params;
    const dadosAtualizados = req.body;

    if (!dadosAtualizados || Object.keys(dadosAtualizados).length === 0) {
        return res.status(400).json({ erro: "Envie pelo menos um campo para atualizar!" });
    }
    if (dadosAtualizados.categoria_habilitacao) {
        dadosAtualizados.categoria_habilitacao = dadosAtualizados.categoria_habilitacao.toUpperCase();
    }
    conn("Clientes")
        .where({ id: id })
        .first()
        .then((ClienteExiste) => {
            if (!ClienteExiste) {
                return res.status(404).json({ erro: "Cliente não encontrado!" });
            }
            conn("Clientes")
                .where({ id: id })
                .update(dadosAtualizados)
                .then(() => {
                    res.status(200).json({ resposta: "Cliente atualizado com sucesso!" });
                })
                .catch(next);
        })
        .catch(next);
});

api.use((err, req, res, next) => {
    res.status(err.status || 500).json({
        erro: err.message || "Erro interno no servidor"
    });
});

api.listen(port, () => {
    console.log(`API rodando em http://localhost:${port}`);
});
