import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { VisaoGeral } from './pages/VisaoGeral'
import { Vendas } from './pages/Vendas'
import { Produtos } from './pages/Produtos'
import { Stock } from './pages/Stock'
import { Fornecedores } from './pages/Fornecedores'
import { Despesas } from './pages/Despesas'
import { Relatorios } from './pages/Relatorios'
import { Definicoes } from './pages/Definicoes'

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<VisaoGeral />} />
        <Route path="/vendas" element={<Vendas />} />
        <Route path="/produtos" element={<Produtos />} />
        <Route path="/stock" element={<Stock />} />
        <Route path="/fornecedores" element={<Fornecedores />} />
        <Route path="/despesas" element={<Despesas />} />
        <Route path="/relatorios" element={<Relatorios />} />
        <Route path="/definicoes" element={<Definicoes />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
