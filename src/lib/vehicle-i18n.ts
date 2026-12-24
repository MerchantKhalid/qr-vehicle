import { getLang } from "./i18n";
const en = {
  title: "My vehicles", saved: "Saved.", editLink: "Edit details", back: "Back to my vehicles", printHelp: "Print the sticker, cut it out and fix it where people can scan it.", add: "Add vehicle", edit: "Edit vehicle", save: "Save vehicle", del: "Delete vehicle",
  confirm: "I want to permanently delete this vehicle", none: "No vehicles yet. Add your first one.",
  invalid: "Fill in all required fields (up to 40 characters; registration up to 15).", max: "You can register up to 20 vehicles.",
  type: "Type", nickname: "Nickname", manufacturer: "Manufacturer", model: "Model", colour: "Colour", registration: "Registration (optional)",
  qrOn: "QR code is active", qrOff: "QR code is off", turnOn: "Activate QR code", turnOff: "Deactivate QR code", png: "Download PNG", pdf: "Download sticker (PDF, 80 × 100 mm)", soon: "Messaging the owner is not available yet.",
  modelShown: "Visitors see the manufacturer and model", modelHidden: "Manufacturer and model are hidden from visitors", hideModel: "Hide manufacturer and model", showModel: "Show manufacturer and model",
  CAR: "Car", MOTORCYCLE: "Motorcycle", SCOOTER: "Scooter", BICYCLE: "Bicycle", VAN: "Van", TRUCK: "Truck",
};
const pt: typeof en = {
  title: "Os meus veículos", saved: "Guardado.", editLink: "Editar dados", back: "Voltar aos meus veículos", printHelp: "Imprima o autocolante, recorte-o e coloque-o onde possa ser lido.", add: "Adicionar veículo", edit: "Editar veículo", save: "Guardar veículo", del: "Eliminar veículo",
  confirm: "Quero eliminar este veículo definitivamente", none: "Ainda não tem veículos. Adicione o primeiro.",
  invalid: "Preencha os campos obrigatórios (até 40 caracteres; matrícula até 15).", max: "Pode registar até 20 veículos.",
  type: "Tipo", nickname: "Nome do veículo", manufacturer: "Marca", model: "Modelo", colour: "Cor", registration: "Matrícula (opcional)",
  qrOn: "Código QR ativo", qrOff: "Código QR desativado", turnOn: "Ativar código QR", turnOff: "Desativar código QR", png: "Descarregar PNG", pdf: "Descarregar autocolante (PDF, 80 × 100 mm)", soon: "Ainda não é possível enviar mensagens ao dono.",
  modelShown: "Os visitantes veem a marca e o modelo", modelHidden: "A marca e o modelo estão ocultos", hideModel: "Ocultar marca e modelo", showModel: "Mostrar marca e modelo",
  CAR: "Carro", MOTORCYCLE: "Mota", SCOOTER: "Trotinete / scooter", BICYCLE: "Bicicleta", VAN: "Carrinha", TRUCK: "Camião",
};
export async function vdict() { return (await getLang()) === "en" ? en : pt; }
