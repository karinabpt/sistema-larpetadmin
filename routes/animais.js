import express from "express";
import Animal from "../models/Animal.js";
import Abrigo from "../models/Abrigo.js";

const router = express.Router();

// Read: listar os registros
router.get("/lst", async (req, res) => {
    try {
        const animais = await Animal.find().populate("abrigo");
        res.render("animal/lst", {
            animais,
            pesquisar: "",
            pagina: "animais"
        });
    } catch (erro) {
        console.log(erro);
        res.render("erro", {
            mensagem: "Não foi possível listar os animais.",
            pagina: "animais"
        });
    }
});

/// Filtro/Pesquisa pelo nome ou status do animal
router.post("/lst", async (req, res) => {
    try {
        const { pesquisar } = req.body;

        const texto = pesquisar.trim()
            .slice(0, 50)
            .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const animais = await Animal.find({
            $or: [
                { nome: new RegExp(texto, "i") },
                { status: new RegExp(texto, "i") }
            ]
        }).populate("abrigo");

        res.render("animal/lst", {
            animais,
            pesquisar,
            pagina: "animais"
        });

    } catch (erro) {
        console.log(erro);

        res.render("erro", {
            mensagem: "Não foi possível pesquisar os animais.",
            pagina: "animais"
        });
    }
});

// Create: abrir o formulário de cadastro
router.get("/add", async (req, res) => {
    try {
        const abrigos = await Abrigo.find();

        res.render("animal/add", {
            animal: {},
            abrigos,
            erro: null,
            pagina: "animais"
        });
    } catch (erro) {
        console.log(erro);
        res.render("erro", {
            mensagem: "Não foi possível carregar os abrigos.",
            pagina: "animais"
        });
    }
});

// Create: gravar o novo registro
router.post("/add/ok", async (req, res) => {
    const { nome, especie, raca, porte, sexo, status, abrigo } = req.body;

    try {
        await Animal.create({
            nome,
            especie,
            raca,
            porte,
            sexo,
            status,
            abrigo
        });

        res.render("animal/addok", {
            nome,
            pagina: "animais"
        });

    } catch (erro) {
        console.log(erro);
        const abrigos = await Abrigo.find();

        res.render("animal/add", {
            animal: req.body,
            abrigos,
            erro: "Não foi possível cadastrar. Preencha todos os campos obrigatórios e selecione um abrigo válido.",
            pagina: "animais"
        });
    }
});

// Update: abrir o formulário de edição
router.get("/edt/:id", async (req, res) => {
    try {
        const animal = await Animal.findById(req.params.id)
            .populate("abrigo");

        if (!animal) {
            return res.render("erro", {
                mensagem: "Animal não encontrado.",
                pagina: "animais"
            });
        }

        const abrigos = await Abrigo.find();

        res.render("animal/edt", {
            animal,
            abrigos,
            erro: null,
            pagina: "animais"
        });

    } catch (erro) {
        console.log(erro);
        res.render("erro", {
            mensagem: "ID inválido.",
            pagina: "animais"
        });
    }
});

// Update: gravar as alterações do registro
router.post("/edt/:id", async (req, res) => {
    try {
        const animal = await Animal.findByIdAndUpdate(
            req.params.id,
            {
                nome: req.body.nome,
                especie: req.body.especie,
                raca: req.body.raca,
                porte: req.body.porte,
                sexo: req.body.sexo,
                status: req.body.status,
                abrigo: req.body.abrigo
            },
            { runValidators: true }
        );

        if (!animal) {
            return res.render("erro", {
                mensagem: "Animal não encontrado.",
                pagina: "animais"
            });
        }

        res.render("animal/edtok", {
            pagina: "animais"
        });

    } catch (erro) {
        console.log(erro);
        res.render("erro", {
            mensagem: "Não foi possível atualizar. Verifique os dados e o ID.",
            pagina: "animais"
        });
    }
});

// Delete: excluir o registro
router.post("/del/:id", async (req, res) => {
    try {
        await Animal.findByIdAndDelete(req.params.id);
        res.redirect("/animal/lst");

    } catch (erro) {
        console.log(erro);
        res.render("erro", {
            mensagem: "Não foi possível excluir. ID inválido.",
            pagina: "animais"
        });
    }
});

// Read: visualizar um registro
router.get("/det/:id", async (req, res) => {
    try {
        const animal = await Animal.findById(req.params.id).populate("abrigo");
        if (!animal) {
            return res.render("erro", { mensagem: "Animal não encontrado.", pagina: "animais" });
        }
        res.render("animal/det", { animal, pagina: "animais" });
    } catch (erro) {
        console.log(erro);
        res.render("erro", { mensagem: "ID inválido.", pagina: "animais" });
    }
});

export default router;
