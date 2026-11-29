import express from "express";
import Adocao from "../models/Adocao.js";
import Animal from "../models/Animal.js";

const router = express.Router();

// Read: listar os registros
router.get("/lst", async (req, res) => {
    try {
        const adocoes = await Adocao.find().populate("animal");

        res.render("adocao/lst", {
            adocoes,
            pesquisar: "",
            pagina: "adocoes"
        });

    } catch (erro) {
        console.log(erro);
        res.render("erro", {
            mensagem: "Não foi possível listar as adoções.",
            pagina: "adocoes"
        });
    }
});

// Filtro/Pesquisa pelo nome do animal ou do adotante
router.post("/lst", async (req, res) => {
    try {
        const { pesquisar } = req.body;

        const texto = pesquisar.trim()
            .slice(0, 50)
            .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        // Pesquisa os animais pelo nome
        const animais = await Animal.find({
            nome: new RegExp(texto, "i")
        });

        // Obtém os IDs dos animais encontrados
        const idsAnimais = animais.map(a => a._id);

        // Pesquisa pelo nome do adotante ou pelo animal
        const adocoes = await Adocao.find({
            $or: [
                { adotante: { $regex: texto, $options: "i" } },
                { animal: { $in: idsAnimais } }
            ]
        }).populate("animal");

        res.render("adocao/lst", {
            adocoes,
            pesquisar,
            pagina: "adocoes"
        });

    } catch (erro) {
        console.log(erro);

        res.render("erro", {
            mensagem: "Não foi possível pesquisar as adoções.",
            pagina: "adocoes"
        });
    }
});

// Create: abrir o formulário de cadastro
router.get("/add", async (req, res) => {
    try {
        const animais = await Animal.find({ status: "Disponível" });

        res.render("adocao/add", {
            adocao: {},
            animais,
            erro: null,
            pagina: "adocoes"
        });

    } catch (erro) {
        console.log(erro);
        res.render("erro", {
            mensagem: "Não foi possível carregar os animais.",
            pagina: "adocoes"
        });
    }
});

// Create: gravar o novo registro
router.post("/add/ok", async (req, res) => {
    const { animal, adotante, telefone, endereco, dataAdocao } = req.body;

    try {
        // Verifica se o animal existe e está disponível
        const animalSelecionado = await Animal.findOne({
            _id: animal,
            status: "Disponível"
        });

        if (!animalSelecionado) {
            const animais = await Animal.find({ status: "Disponível" });

            return res.render("adocao/add", {
                adocao: req.body,
                animais,
                erro: "Animal não encontrado ou não está disponível para adoção.",
                pagina: "adocoes"
            });
        }

        await Adocao.create({
            animal,
            adotante,
            telefone,
            endereco,
            dataAdocao
        });

        // Atualiza o status do animal
        animalSelecionado.status = "Adotado";
        await animalSelecionado.save();

        res.render("adocao/addok", {
            animal: animalSelecionado.nome,
            pagina: "adocoes"
        });

    } catch (erro) {
        console.log(erro);

        const animais = await Animal.find({ status: "Disponível" });

        res.render("adocao/add", {
            adocao: req.body,
            animais,
            erro: "Não foi possível cadastrar. Preencha todos os campos obrigatórios.",
            pagina: "adocoes"
        });
    }
});

// Update: abrir o formulário de edição
router.get("/edt/:id", async (req, res) => {
    try {
        const adocao = await Adocao.findById(req.params.id)
            .populate("animal");

        if (!adocao) {
            return res.render("erro", {
                mensagem: "Adoção não encontrada.",
                pagina: "adocoes"
            });
        }

        // Carrega animais disponíveis e o animal já vinculado
        const animais = await Animal.find({
            $or: [
                { status: "Disponível" },
                { _id: adocao.animal._id }
            ]
        });

        res.render("adocao/edt", {
            adocao,
            animais,
            erro: null,
            pagina: "adocoes"
        });

    } catch (erro) {
        console.log(erro);
        res.render("erro", {
            mensagem: "ID inválido.",
            pagina: "adocoes"
        });
    }
});

// Update: gravar as alterações do registro
router.post("/edt/:id", async (req, res) => {
    try {
        const adocaoAnterior = await Adocao.findById(req.params.id);

        if (!adocaoAnterior) {
            return res.render("erro", {
                mensagem: "Adoção não encontrada.",
                pagina: "adocoes"
            });
        }

        const animalAnterior = adocaoAnterior.animal;

        // Verifica se o animal selecionado existe
        const animalNovo = await Animal.findById(req.body.animal);

        if (!animalNovo) {
            return res.render("erro", {
                mensagem: "Animal não encontrado.",
                pagina: "adocoes"
            });
        }

        // Atualiza os dados da adoção
        adocaoAnterior.animal = req.body.animal;
        adocaoAnterior.adotante = req.body.adotante;
        adocaoAnterior.telefone = req.body.telefone;
        adocaoAnterior.endereco = req.body.endereco;
        adocaoAnterior.dataAdocao = req.body.dataAdocao;

        await adocaoAnterior.save();

        // Se o animal foi trocado, atualiza os status
        if (String(animalAnterior) !== String(req.body.animal)) {
            await Animal.findByIdAndUpdate(animalAnterior, {
                status: "Disponível"
            });

            animalNovo.status = "Adotado";
            await animalNovo.save();
        }

        res.render("adocao/edtok", {
            pagina: "adocoes"
        });

    } catch (erro) {
        console.log(erro);
        res.render("erro", {
            mensagem: "Não foi possível atualizar. Verifique os dados e o ID.",
            pagina: "adocoes"
        });
    }
});

// Delete: excluir o registro
router.post("/del/:id", async (req, res) => {
    try {
        const adocao = await Adocao.findByIdAndDelete(req.params.id);

        // Ao excluir a adoção, libera o animal novamente
        if (adocao) {
            await Animal.findByIdAndUpdate(adocao.animal, {
                status: "Disponível"
            });
        }

        res.redirect("/adocao/lst");

    } catch (erro) {
        console.log(erro);
        res.render("erro", {
            mensagem: "Não foi possível excluir. ID inválido.",
            pagina: "adocoes"
        });
    }
});

// Read: visualizar um registro
router.get("/det/:id", async (req, res) => {
    try {
        const adocao = await Adocao.findById(req.params.id).populate("animal");
        if (!adocao) {
            return res.render("erro", { mensagem: "Adoção não encontrada.", pagina: "adocoes" });
        }
        res.render("adocao/det", { adocao, pagina: "adocoes" });
    } catch (erro) {
        console.log(erro);
        res.render("erro", { mensagem: "ID inválido.", pagina: "adocoes" });
    }
});

export default router;
