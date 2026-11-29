import conexao from "../config/conexao.js";

const AdocaoSchema = new conexao.Schema({
    animal: {
        type: conexao.Schema.Types.ObjectId,
        ref: "Animal",
        required: true
    },
    adotante: { type: String, required: true, trim: true },
    telefone: { type: String, required: true, trim: true },
    endereco: { type: String, required: true, trim: true },
    dataAdocao: { type: String, required: true, trim: true }
});

const Adocao = conexao.model("Adocao", AdocaoSchema, "adocoes");

export default Adocao;