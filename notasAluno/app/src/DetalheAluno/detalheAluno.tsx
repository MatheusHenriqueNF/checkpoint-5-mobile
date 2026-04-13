import { View, Text, TouchableOpacity, Button } from "react-native";
import { useLocalSearchParams } from "expo-router";
import Input from "@/app/components/Input/input";
import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "@firebase/firestore";
import { firestore } from "@/services/firebase";
import {useRouter} from "expo-router";

export default function DetalheAluno() {
  const [nota1, setNota1] = useState("");
  const [nota2, setNota2] = useState("");
  const [nota3, setNota3] = useState("");
  const [media, setMedia] = useState<number | null>(null);

  const route = useRouter();

  const { idAluno, nome } = useLocalSearchParams<{
    idAluno: string;
    nome?: string;
  }>();

  function calcularMedia() {
    const n1 = parseFloat(nota1);
    const n2 = parseFloat(nota2);
    const n3 = parseFloat(nota3);

    if (
      (!isNaN(n1) && (n1 < 0 || n1 > 10)) ||
      (!isNaN(n2) && (n2 < 0 || n2 > 10)) ||
      (!isNaN(n3) && (n3 < 0 || n3 > 10))
    ) {
      alert("As notas devem estar entre 0 e 10.");
      return;
    }

    if (nota1 === "" && nota2 === "" && nota3 === "") {
      alert("Por favor, insira pelo menos uma nota.");
      return;
    }

    if (isNaN(n1) && !isNaN(n2) && !isNaN(n3)) {
      setMedia((n2 + n3) / 2);
      return;
    }

    if (!isNaN(n1) && isNaN(n2) && !isNaN(n3)) {
      setMedia((n1 + n3) / 2);
      return;
    }

    if (!isNaN(n1) && !isNaN(n2) && isNaN(n3)) {
      setMedia((n1 + n2) / 2);
      return;
    }

    if (!isNaN(n1) && !isNaN(n2) && !isNaN(n3)) {
      setMedia((n1 + n2 + n3) / 3);
      return;
    }

    if (!isNaN(n1) && isNaN(n2) && isNaN(n3)) {
      alert("Preencha pelo menos duas notas.");
      return;
    }

    if (isNaN(n1) && !isNaN(n2) && isNaN(n3)) {
      alert("Preencha pelo menos duas notas.");
      return;
    }

    if (isNaN(n1) && isNaN(n2) && !isNaN(n3)) {
      alert("Preencha pelo menos duas notas.");
      return;
    }
  }

  async function cadastrar() {
    const idNotas = "0";

    try {
      await setDoc(doc(firestore, "alunos", String(idAluno), "notas", idNotas), {
        cp1: nota1.trim(),
        cp2: nota2.trim(),
        cp3: nota3.trim()
      });

      alert("Notas salvas com sucesso");
    } catch (error) {
      console.log(error);
    }
  }

  async function buscarNotas() {
    const idNotas = "0";

    try {
      const documentoRef = doc(firestore, "alunos", String(idAluno), "notas", idNotas);
      const documento = await getDoc(documentoRef);

      if (!documento.exists()) {
        setNota1("");
        setNota2("");
        setNota3("");
        setMedia(null);
        return;
      }

      const dados = documento.data();

      setNota1(dados.cp1 ?? "");
      setNota2(dados.cp2 ?? "");
      setNota3(dados.cp3 ?? "");
    } catch (error) {
      console.log("Erro ao buscar notas:", error);
    }
  }

  useEffect(() => {
    buscarNotas();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
      <Text>Aluno: {nome}</Text>

      <Input placeholder="Nota 1" value={nota1} onChangeText={setNota1} />
      <Input placeholder="Nota 2" value={nota2} onChangeText={setNota2} />
      <Input placeholder="Nota 3" value={nota3} onChangeText={setNota3} />

      <Text style={{ marginTop: 10 }}>
        Média: {media !== null ? media.toFixed(2) : ""}
      </Text>

      <TouchableOpacity onPress={calcularMedia} style={{ marginTop: 15 }}>
        <Text>Calcular Média</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={cadastrar} style={{ marginTop: 15 }}>
        <Text>Salvar Notas</Text>
      </TouchableOpacity>

      <Button title="Voltar" onPress={() => route.back()} />
    </View>
  );
}