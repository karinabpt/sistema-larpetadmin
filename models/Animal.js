import conexao from "../config/conexao.js";

const AnimalSchema = new conexao.Schema({
    nome: { type: String, required: true, trim: true },
    especie: { type: String, required: true, trim: true },
    raca: { type: String, trim: true },
    porte: { type: String, required: true, trim: true },
    sexo: { type: String, required: true, trim: true },
    status: { type: String, required: true, default: "Disponível" },
    abrigo: {
        type: conexao.Schema.Types.ObjectId,
        ref: "Abrigo",
        required: true
    }
});

const Animal = conexao.model("Animal", AnimalSchema,"animais");

export default Animal;