import { useState } from 'react'
import './App.css'
import { CardDemo } from './card'

function App() {
  const [count, setCount] = useState(0)

  return (
    <><CardDemo /> 
    <p> Hei der</p>
    <div className="text-red-500">TEST</div>
    </>
    
  )
}

export default App
