import { View, Text, Alert } from "react-native";
import styles from "./style";
import Button from "./components/Button/button";
import Input from "./components/Input/input";
import { useState } from "react";
import { useRouter } from "expo-router";

import { signInWithEmailAndPassword} from "firebase/auth";
import { auth } from "../services/firebase";

export default function Home() {
  const route = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [erroLocal, setErroLocal] = useState<string | null>(null);

  function validarCampos() {


    const e = email.trim();
    const p = password.trim();

    if (!e && !p) {
      setErroLocal("E-mail e senha são obrigatórios.");
      return false;

    } else if (!e) {
      setErroLocal("E-mail é obrigatório.");
      
      return false;

    } else if (!p) {
      
      setErroLocal("Senha é obrigatória.");
      return false;
    }

    setErroLocal(null);
    
    
    return true;
  
  
  }

  async function logar() {
    if (!validarCampos()) return;

    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const token = await credential.user.getIdToken();
      console.log("TOKEN:", token);

      route.push({
        pathname: "../src/ListaAluno/listaAluno",
        params: { email },
      });
    } 
    
    catch (error: any) {
      if (error.code === "auth/invalid-credential") {
        setErroLocal("E-mail ou senha inválidos.");
      } 
      
      else if (error.code === "auth/invalid-email") {
        setErroLocal("Formato de e-mail inválido.");
      } 
      
      else {
        setErroLocal("Não foi possível fazer login.");
      }
    }


  }

  return (
    
    
    <View style={styles.container}>
    
      <Input placeholder="Digite o seu email" value={email} onChangeText={setEmail} />
      <Input placeholder="Digite a sua senha" value={password} onChangeText={setPassword} secureTextEntry />

      {erroLocal && <Text style={{ color: "red", marginTop: 8 }}>{erroLocal}</Text>}

    
      <Button title="Login" onPress={logar} />
    
    
    </View>
  
);
}