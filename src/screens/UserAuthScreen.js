import React from 'react';
import {View,Text,TouchableOpacity,StyleSheet,ScrollView} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from '../components/theme';
import {useAuth} from '../context/AuthContext';
import ScreenWrapper from '../components/ScreenWrapper';
export default function UserAuthScreen({navigation}){
 const {colors:c}=useTheme();const {loginAsGuest}=useAuth();
 return <ScreenWrapper><ScrollView contentContainerStyle={{flexGrow:1,justifyContent:'center',padding:28}}>
 <View style={{width:'100%',maxWidth:420,alignSelf:'center',gap:18}}>
 <Ionicons name="flash-outline" color={c.text} size={42}/>
 <Text style={{fontSize:36,fontWeight:'700',letterSpacing:-1.5,color:c.text}}>Welcome to ZipTap.</Text>
 <Text style={{fontSize:16,color:c.muted,lineHeight:24}}>Shopping, simplified.</Text>
 <View style={{backgroundColor:c.surface,borderColor:c.border,borderWidth:1,borderRadius:16,padding:20,gap:12}}>
 <Text style={{color:c.text,fontWeight:'600',fontSize:18}}>Explore the demo</Text>
 <Text style={{color:c.muted,lineHeight:22}}>Account sign-in and registration are temporarily unavailable. No password or personal information is required to explore.</Text>
 <TouchableOpacity accessibilityRole="button" onPress={async()=>{await loginAsGuest();navigation.reset({index:0,routes:[{name:'MainApp'}]})}} style={{backgroundColor:c.primary,padding:16,borderRadius:12,alignItems:'center'}}><Text style={{color:'#fff',fontWeight:'700'}}>Continue as guest</Text></TouchableOpacity>
 </View>
 </View></ScrollView></ScreenWrapper>;
}
