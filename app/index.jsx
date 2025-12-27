import {  useEffect, useState } from "react";
import { Pressable, Text, TextInput, View, StyleSheet, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AsyncStorage  from '@react-native-async-storage/async-storage'
import { Inter_500Medium , useFonts} from '@expo-google-fonts/inter'
import {data} from '@/data/todos'
import { router } from "expo-router";

export default function Index() {
  const [todo, setTodo] = useState([])
  const [text, setText] = useState('')
  const [loaded,error] = useFonts({
    Inter_500Medium,
  })

  useEffect(()=>{
    const fetchData = async () =>{
      try{
        const jsonValue  =  await AsyncStorage.getItem("TodoApp")
        console.log("loaded from storage:",jsonValue)
        const storageTodos = jsonValue != null ? JSON.parse(jsonValue) : null 
        if(storageTodos && storageTodos.length){
          setTodo(storageTodos.sort((a,b)=>b.id - a.id))
        } else {
          setTodo(data.sort((a,b)=>b.id - a.id))
        }
      }
      catch(err){
        console.log(err)
      }
    }
    fetchData()
  },[])

  useEffect(()=>{
    const storeData = async() =>{
      try{
        const jsonValue = JSON.stringify(todo)
        await AsyncStorage.setItem("TodoApp",jsonValue)
      } catch(e){
        console.log(e)
      }
    }
    storeData()
  },[todo])


  if(!loaded && !error){
    return null
  }

  const addTodo = () =>{
    if(text.trim()){
      const newId = todo.length > 0 ? todo[0].id+1 : 1
      setTodo([{id:newId,title:text,complete:false},...todo])
      setText('')
    }
  }

  const toggleTodo = (id) =>{
    setTodo(todo.map(todo => todo.id === id ? { ...todo,complete:!todo.complete}:todo))
  }

  const removeTodo = (id) =>{
    setTodo(todo.filter(todo=>todo.id!== id))
  }

  const handlePress = (id) =>{
    router.push(`/todo/${id}`)
  }

  const renderItem = (({item})=>(
    <View style={styles.todoItem}>
      <Pressable onPress={()=>handlePress(item.id)} onLongPress={()=>toggleTodo(item.id)}>
        <Text style={[styles.todoText,item.complete && styles.completedText]}>{item.title}</Text>
      </Pressable>
      <Pressable onPress={()=>removeTodo(item.id)}>
        <MaterialCommunityIcons name="delete-circle" size={36} color="red" selectable={undefined}/>
      </Pressable>
    </View>
  ))
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput style={styles.input}
          placeholder="Add a new ToDo"
          maxLength={30}
          placeholderTextColor="gray"
          value={text}
          onChangeText={setText}
        />
        <Pressable onPress={addTodo} style={styles.addButton}>
          <Text style={styles.addButtonText}>ADD</Text>
        </Pressable>
      </View>
      <FlatList  
        data={todo}
        renderItem={renderItem}
        keyExtractor={todo =>todo.id}
        contentContainerStyle={{flexGrow:1}}/>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:{
    flex:1,
    width:'100%',
    backgroundColor:'black'
  },
  inputContainer:{
    flexDirection:'row',
    alignItems:'center',
    marginBottom:10,
    padding:10,
    width:'100%',
    maxWidth:1024,
    pointerEvents:'auto',
    marginHorizontal:'auto'
  },
  input:{
    flex:1,
    borderColor:'gray',
    borderWidth:1,
    borderRadius:5,
    padding:10,
    marginRight:10,
    fontSize:18,
    fontFamily:" Inter_500Medium",
    minWidth:0,
    color:'white'
  },
  addButton:{
    backgroundColor:'white',
    borderRadius:5,
    padding:10,
  },
  addButtonText:{
    fontSize:18,
    color:'black'
  },
  todoItem:{
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'space-between',
    gap:4,
    padding:10,
    borderBottomColor:'gray',
    borderBottomWidth:1,
    width:'100%',
    maxWidth:1024,
    marginHorizontal:'auto',
    pointerEvents:'auto',
  },
  todoText:{
    flex:1,
    fontSize:18,
    color:'white',
    fontFamily:" Inter_500Medium",
  },
  completedText:{
    textDecorationLine:'line-through',
    color:'gray'
  }
})