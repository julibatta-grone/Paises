function textoObligatorio(valor, campo) {
  const texto = typeof valor === 'string' ? valor.trim() : '';
  if (!texto) throw new Error(`${campo} es obligatorio.`);
  if (texto.length > 50) throw new Error(`${campo} no puede superar los 50 caracteres.`);
  return texto;
}

function idPositivo(valor, campo) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) throw new Error(`${campo} no es válido.`);
  return id;
}

module.exports = { textoObligatorio, idPositivo };
