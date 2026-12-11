// Lembra se o editor de avatar foi aberto a partir do Perfil (para o "Voltar para perfil" não criar laço no histórico).
let vindoDoPerfil = false
export const marcarVindoDoPerfil = () => {
  vindoDoPerfil = true
}
export const veioDoPerfil = () => vindoDoPerfil
export const limparVindoDoPerfil = () => {
  vindoDoPerfil = false
}
