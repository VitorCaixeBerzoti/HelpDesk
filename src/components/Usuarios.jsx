import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Usuarios.css'
import { API_URL } from '../config/api.js'

function Usuarios() {
  const navigate = useNavigate()

  const [usuarios, setUsuarios] = useState([])
  const [busca, setBusca] = useState('')
  const [filtroCargo, setFiltroCargo] = useState('TODOS')
  const [mostrarCadastro, setMostrarCadastro] = useState(false)
  const [erroConsulta, setErroConsulta] = useState('')

  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [cargo, setCargo] = useState('USUARIO')

  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  const [carregando, setCarregando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [versao, setVersao] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function buscarUsuarios() {
      try {
        const token = localStorage.getItem('token')

        const response = await fetch(`${API_URL}/usuarios`, {
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (!response.ok) {
          setErroConsulta(data.mensagem || 'Erro ao carregar usuários')
          return
        }

        setErroConsulta('')
        setUsuarios(data.usuarios || [])
      } catch (erro) {
        if (controller.signal.aborted) return
        console.error(erro)
        setErroConsulta('Não foi possível carregar os usuários')
      } finally {
        if (!controller.signal.aborted) setCarregando(false)
      }
    }
    buscarUsuarios()
    return () => controller.abort()
  }, [versao])

  async function handleCriarUsuario(event) {
    event.preventDefault()

    try {
      setEnviando(true)
      setErro('')
      setSucesso('')

      const token = localStorage.getItem('token')

      const response = await fetch(`${API_URL}/usuarios`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome,
          email,
          senha,
          cargo
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setErro(data.mensagem || 'Erro ao criar usuário')
        return
      }

      setSucesso('Usuário criado com sucesso')

      setNome('')
      setEmail('')
      setSenha('')
      setCargo('USUARIO')
      setMostrarCadastro(false)
      setBusca('')
      setFiltroCargo('TODOS')

      setCarregando(true)
      setVersao((versao) => versao + 1)
    } catch (erro) {
      console.error(erro)
      setErro('Não foi possível criar o usuário')
    } finally {
      setEnviando(false)
    }
  }

  function traduzirCargo(cargo) {
    if (cargo === 'ADMIN') {
      return 'Administrador'
    }

    if (cargo === 'TECNICO') {
      return 'Técnico'
    }

    return 'Usuário'
  }

  const usuariosFiltrados = usuarios.filter((usuario) => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR')
    return (filtroCargo === 'TODOS' || usuario.cargo === filtroCargo) &&
      `${usuario.nome} ${usuario.email}`.toLocaleLowerCase('pt-BR').includes(termo)
  })

  return (
    <div className="usuarios">
      <div className="usuarios-container">
        <button
          className="usuarios-voltar"
          onClick={() => navigate('/dashboard')}
        >
          ← Voltar para o Dashboard
        </button>

        <div className="usuarios-header">
          <div>
            <h1>Consulta de usuários</h1>
            <p>Encontre pessoas e consulte seus dados e permissões de acesso.</p>
          </div>
          <button className="usuarios-novo" aria-expanded={mostrarCadastro} aria-controls="cadastro-usuario" onClick={() => { setMostrarCadastro(!mostrarCadastro); setErro('') }}>
            {mostrarCadastro ? 'Fechar cadastro' : '+ Novo usuário'}
          </button>
        </div>
        {sucesso && <p className="usuarios-sucesso" role="status">{sucesso}</p>}
        {mostrarCadastro && <div className="usuarios-card" id="cadastro-usuario">
          <h2>Novo usuário</h2>

          <form className="usuarios-form" onSubmit={handleCriarUsuario}>
            <div className="usuarios-form-grupo">
              <label htmlFor="usuario-nome">Nome</label>

              <input
                type="text"
                id="usuario-nome"
                required
                placeholder="Nome completo"
                value={nome}
                onChange={(event) => setNome(event.target.value)}
              />
            </div>

            <div className="usuarios-form-grupo">
              <label htmlFor="usuario-email">Email</label>

              <input
                type="email"
                id="usuario-email"
                required
                placeholder="usuario@email.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className="usuarios-form-grupo">
              <label htmlFor="usuario-senha">Senha</label>

              <input
                type="password"
                id="usuario-senha"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Senha do usuário"
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
              />
            </div>

            <div className="usuarios-form-grupo">
              <label htmlFor="usuario-cargo">Cargo</label>

              <select
                id="usuario-cargo"
                value={cargo}
                onChange={(event) => setCargo(event.target.value)}
              >
                <option value="USUARIO">Usuário</option>

                <option value="TECNICO">Técnico</option>

                <option value="ADMIN">Administrador</option>
              </select>
            </div>

            <button
              className="usuarios-form-botao"
              type="submit"
              disabled={enviando}
            >
              {enviando ? 'Criando usuário...' : 'Criar usuário'}
            </button>
          </form>

          {erro && <p className="usuarios-erro">{erro}</p>}

        </div>}

        <section className="usuarios-consulta" aria-label="Usuários cadastrados">
          <div className="usuarios-filtros">
            <label>Buscar usuário
              <input type="search" placeholder="Nome ou e-mail" value={busca} onChange={(event) => setBusca(event.target.value)} />
            </label>
            <label>Cargo
              <select value={filtroCargo} onChange={(event) => setFiltroCargo(event.target.value)}>
                <option value="TODOS">Todos os cargos</option>
                <option value="USUARIO">Usuário</option>
                <option value="TECNICO">Técnico</option>
                <option value="ADMIN">Administrador</option>
              </select>
            </label>
          </div>

        {carregando && <p role="status">Carregando usuários...</p>}
        {erroConsulta && <p className="usuarios-erro" role="alert">{erroConsulta}</p>}

        {!carregando && !erroConsulta && usuariosFiltrados.length === 0 && (
          <p className="usuarios-vazio">{usuarios.length ? 'Nenhum usuário encontrado. Tente outro nome, e-mail ou cargo.' : 'Nenhum usuário cadastrado.'}</p>
        )}

        {!carregando && !erroConsulta && <>
          <p className="usuarios-contagem" role="status">{usuariosFiltrados.length} de {usuarios.length} usuários</p>
          {usuariosFiltrados.length > 0 && <div className="usuarios-tabela-container">
            <table className="usuarios-tabela">
              <caption>Usuários cadastrados e permissões de acesso</caption>
              <thead><tr><th scope="col">Nome</th><th scope="col">E-mail</th><th scope="col">Cargo</th><th scope="col">Cadastrado em</th></tr></thead>
              <tbody>{usuariosFiltrados.map((usuario) => (
                <tr key={usuario.id}>
                  <td><strong>{usuario.nome}</strong></td>
                  <td>{usuario.email}</td>
                  <td><span className="usuario-cargo">{traduzirCargo(usuario.cargo)}</span></td>
                  <td>{new Date(usuario.dataDeCriacao).toLocaleDateString('pt-BR')}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>}
        </>}
        </section>
      </div>
    </div>
  )
}

export default Usuarios
