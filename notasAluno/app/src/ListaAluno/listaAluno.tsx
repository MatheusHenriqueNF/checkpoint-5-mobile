import { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { collection, deleteDoc, doc, getDocs } from "firebase/firestore";
import { firestore } from "@/services/firebase";
import Button from "@/app/components/Button/button";

type Aluno = {
  idAluno: string;
  nome: string;
};



export default function ListaAluno() {
  const router = useRouter();
  const [alunos, setAlunos] = useState<Aluno[]>([]);

  async function buscarAlunos() {
    try {
      const documento = await getDocs(collection(firestore, "alunos"));

      const lista = documento.docs.map((doc) => ({
        idAluno: doc.id,
        nome: doc.data().nome,
      }));

      setAlunos(lista);
    } catch (error) {
      console.log("Erro ao buscar alunos:", error);
      alert("Não foi possível carregar os alunos.");
    }
  }

  useEffect(() => {
    buscarAlunos();
  }, []);


 function confirmarExclusao(aluno: Aluno) {
  Alert.alert(
    "Excluir aluno",
    `Deseja realmente excluir o aluno ${aluno.nome}?`,
    [
      {
        text: "Não",
        style: "cancel",
      },
      {
        text: "Sim",
        style: "destructive",
        onPress: () => excluirAluno(aluno),
      },
    ]
  );
}

async function excluirAluno(aluno: Aluno) {
  try {
    await deleteDoc(doc(firestore, "alunos", aluno.idAluno));

    Alert.alert("Sucesso", "Aluno excluído com sucesso.");
    buscarAlunos();
  } catch (error) {
    Alert.alert("Erro", "Não foi possível excluir o aluno.");
  }
}

  return (
    <View style={{ flex: 1, backgroundColor: "#fff", padding: 20 }}>

      <Button title="Cadastrar" onPress={() => router.push("../CadastroAluno/cadastroAluno")} ></Button>

      <FlatList
        data={alunos}
        keyExtractor={(item) => item.idAluno}

        renderItem={({ item }) => ( 
          <View style={{ flex: 1, flexDirection: "row", justifyContent: "space-around", alignItems: "center",borderBottomWidth: 1, }}>  
          <TouchableOpacity
            onPress={() => router.push({
                      pathname: "../DetalheAluno/detalheAluno",
                      params: { idAluno: item.idAluno, nome: item.nome },
                    })}
            style={{
              padding: 14,
              
            }}
          >

            <Text>{item.nome}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ backgroundColor: "blue", padding: 10, borderRadius: 5 }}
            onPress={() => confirmarExclusao(item)}
          >
            <Text style={{ color: "white" }}>Excluir</Text>
          </TouchableOpacity>

            </View>
            
        )}
       
      />

      
      
    </View>
  );
}