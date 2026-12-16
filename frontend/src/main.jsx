import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { ChakraProvider } from '@chakra-ui/react'
import theme from './theme/index.js'
import { BrowserRouter } from "react-router-dom";
import { LanguageProvider } from "./context/LanguageContext";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ChakraProvider theme={theme}>
        <LanguageProvider>
          <App />
        </LanguageProvider>
      </ChakraProvider>
    </BrowserRouter>
  </StrictMode>,
)
