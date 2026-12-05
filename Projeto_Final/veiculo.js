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

        /*Métodos para recomendar veículos */
api.post('/recomendar', (req, res, next) => {
    const { capacidade_passageiros, finalidade, valor_diaria, cnh } = req.body;

    if (!capacidade_passageiros || !valor_diaria|| !cnh) {
        return res.status(400).json({ erro: "Informe capacidade dos passageiros, valor e cnh!" });
    }

    const cnhCliente = cnh.toUpperCase();
    conn("Veiculos as v")
        .join("categorias as c", "v.id_categoria", "c.id")
        .join("tipo_veiculo as t", "c.id_tipo", "t.id") 
        .select(
            "v.id",
            "t.nome as tipo",
            "c.nome as categoria",
            "v.nome as modelo",
            "v.marca",
            "v.cor",
            "v.ano",
            "v.capacidade_passageiros",
            "v.finalidade",
            "v.valor_diaria",
            "c.cnh_exigida",
            "v.placa"
        )
        .where("v.status", "Disponivel")
        .andWhere("v.capacidade_passageiros", ">=", capacidade_passageiros)
        .andWhere("v.valor_diaria", "<=", valor_diaria)
        .then((candidatos) => {
            const recomendados = candidatos
                .filter((v) => cnhCliente.includes(v.cnh_exigida))
                .map((v) => {
                    let pontos = 50;

                    if (finalidade && v.finalidade.toLowerCase() === finalidade.toLowerCase()) {
                        pontos += 35;
                    }

                    if (v.capacidade_passageiros <= Number(capacidade_passageiros) + 2) {
                        pontos += 15;
                    }

                    return {
                        ...v,
                        compatibilidade: `${pontos}%`
                    };
                })
                .sort((a, b) => parseInt(b.compatibilidade) - parseInt(a.compatibilidade));

            if (recomendados.length === 0) {
                return res.status(404).json({ erro: "Nenhum veículo disponível compatível com esses critérios." });
            }

            res.status(200).json(recomendados);
        })
        .catch(next);
});

api.post('/locacoes', (req, res, next) => {
    const { id_cliente, id_veiculo, data_retirada, data_devolucao } = req.body;

    if (!id_cliente || !id_veiculo || !data_retirada || !data_devolucao) {
        return res.status(400).json({ erro: "Informe o ID do cliente, ID do veiculo, data de retirada e data de devolucao!" });
    }

    const inicio = new Date(data_retirada);
    const fim = new Date(data_devolucao);
    const diffTempo = fim - inicio;
    const dias = Math.ceil(diffTempo / (1000 * 60 * 60 * 24));

    if (dias <= 0) {
        return res.status(400).json({ erro: "A data de devolução deve ser posterior à data de retirada!" });
    }

    conn("Clientes")
        .where({ id: id_cliente })
        .first()
        .then((cliente) => {
            if (!cliente) {
                return res.status(404).json({ erro: "Cliente não encontrado!" });
            }
            conn("Veiculos as v")
                .join("Categorias as c", "v.id_categoria", "c.id")
                .select("v.*", "c.cnh_exigida")
                .where("v.id", id_veiculo)
                .first()
                .then((veiculo) => {
                    if (!veiculo) {
                        return res.status(404).json({ erro: "Veículo não encontrado!" });
                    }
                    if (veiculo.status !== "Disponivel") {
                        return res.status(400).json({ erro: "Este veículo não está disponível no momento!" });
                    }

                    if (!cliente.categoria_habilitacao.toUpperCase().includes(veiculo.cnh_exigida)) {
                        return res.status(403).json({
                            erro: `CNH incompatível! Este veículo exige categoria ${veiculo.cnh_exigida}, e o cliente possui ${cliente.categoria_habilitacao}.`
                        });
                    }

                    const valorTotal = dias * Number(veiculo.valor_diaria);

                    conn("Locacoes")
                        .insert({
                            id_cliente: id_cliente,
                            id_veiculo: id_veiculo,
                            data_retirada: data_retirada,
                            data_devolucao: data_devolucao,
                            valor_total: valorTotal
                        })
                        .then(() => {
                            conn("Veiculos")
                                .where({ id: id_veiculo })
                                .update({ status: "Alugado" })
                                .then(() => {
                                    res.status(201).json({
                                        resposta: "Locação realizada com sucesso!",
                                        dias_alugados: dias,
                                        valor_total: valorTotal
                                    });
                                })
                                .catch(next);
                        })
                        .catch(next);
                })
                .catch(next);
        })
        .catch(next);
});

api.get('/locacoes', (req, res, next) => {
    conn("Locacoes as l")
        .join("Clientes as cl", "l.id_cliente", "cl.id")
        .join("Veiculos as v", "l.id_veiculo", "v.id")
        .select(
            "l.id as id_locacao",
            "cl.nome as cliente",
            "cl.cnh",
            "v.id as id_veiculo",
            "v.nome as veiculo",
            "v.placa",
            "v.status as status_veiculo",
            "l.data_retirada",
            "l.data_devolucao",
            "l.valor_total"
        )
        .where("v.status", "Alugado")
        .then((locacoes) => {
            const listaFormatada = locacoes.map((l) => {
                return {
                    ...l,
                    data_retirada: l.data_retirada ? new Date(l.data_retirada).toISOString().split('T')[0] : null,
                    data_devolucao: l.data_devolucao ? new Date(l.data_devolucao).toISOString().split('T')[0] : null
                };
            });

            res.status(200).json(listaFormatada);
        })
        .catch(next);
});

api.patch('/locacoes/:id', (req, res, next) => {
    const { id } = req.params;
    if (!id) {
        return res.status(400).json({ erro: "Informe o ID da locação!" });
    }
    conn("Locacoes")
        .where({ id: id })
        .first()
        .then((locacao) => {
            if (!locacao) {
                return res.status(404).json({ erro: "Locação não encontrada!" });
            }
            conn("Veiculos")
                .where({ id: locacao.id_veiculo })
                .first()
                .then((veiculo) => {
                    if (veiculo.status === "Disponivel") {
                        return res.status(400).json({ erro: "Este veículo já foi devolvido e encontra-se disponível!" });
                    }
                    conn("Veiculos")
                        .where({ id: locacao.id_veiculo })
                        .update({ status: "Disponivel" })
                        .then(() => {
                            res.status(200).json({
                                resposta: "Veículo devolvido e disponível para novas locações!"
                            });
                        })
                        .catch(next);
                })
                .catch(next);
        })
        .catch(next);
});



api.listen(port, () => {
    console.log(`API rodando em http://localhost:${port}`);
}); 