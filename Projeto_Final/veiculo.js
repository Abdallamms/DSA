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

api.use((err, req, res, next) => {
    res.status(err.status || 500).json({
        erro: err.message || "Erro interno no servidor"
    });
});

api.listen(port, () => {
    console.log(`API rodando em http://localhost:${port}`);
});
