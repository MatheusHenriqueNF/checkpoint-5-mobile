import { View, Text, TextInput, Alert } from "react-native";
import styles from "./style";
import Button from "../../components/Button/button";
import {useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { setDoc, addDoc, collection, doc, getDocs } from "firebase/firestore";
import { firestore } from "@/services/firebase"; 
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});


export default function Home() {
  const route = useRouter();

    useEffect(() => {
    permissaoNotificacao();
  },[]);





  const [nome, setNome] = useState("");
  const [erroLocal, setErroLocal] = useState<string | null>(null);



  async function permissaoNotificacao() {
    const { status } = await Notifications.requestPermissionsAsync();
    
    let finalStatus = status;


    if (status !== 'granted') {

      const result = await Notifications.requestPermissionsAsync();
      finalStatus = result.status;

    }



    if (finalStatus !== 'granted') {
      Alert.alert('Permissão negada');

    }
  }

    async function notificar() {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Aluno cadastrado com sucesso!",
        body: "O aluno foi adicionado à lista.",
      },
      trigger: null,
    });
  }

  function validarCampos() {
    const n = nome.trim();

    if (!n) {
      setErroLocal("Nome do aluno é obrigatório.");
      return false;
    }

    setErroLocal(null);
    return true;
  }

  async function gerarProximoId() {
    const documento = await getDocs(collection(firestore, "alunos"));

    if (documento.empty) {
      return "0";
    }

    const id = documento.docs
      .map((item) => Number(item.id))
      .filter((id) => !isNaN(id));

    if (id.length === 0) {
      return "0";
    }

    const maiorId = Math.max(...id);
    return String(maiorId + 1);
  }

  async function cadastrar() {
    if (!validarCampos()) return;

    const alunoId = await gerarProximoId();


    try {
        await setDoc(doc(firestore, "alunos", alunoId), {
        nome: nome.trim()
  });

      notificar();

    } catch (error) {
      console.log(error);
    }
  }

  return (
    <View style={styles.container}>
      <TextInput style={styles.input}
        placeholder="Digite o nome do aluno"
        value={nome}
        onChangeText={setNome}
      />

      {erroLocal && (
        <Text style={{ color: "red", marginTop: 8 }}>{erroLocal}</Text>
      )}

      <Button title="Cadastrar" onPress={cadastrar} />
      <Button title="Voltar" onPress={() => route.back()} />
    </View>
  );
}