import React from 'react';
import {View,Text,TouchableOpacity} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from '../components/theme';
import ScreenWrapper from '../components/ScreenWrapper';
export default function SplashScreen({navigation}){
 const {colors:c}=useTheme();
 return <ScreenWrapper><View style={{flex:1,justifyContent:'center',padding:28,width:'100%',maxWidth:480,alignSelf:'center',gap:20}}>
 <Ionicons name="flash-outline" size={54} color={c.primary}/>
 <Text style={{fontSize:58,fontWeight:'800',letterSpacing:-3,color:c.text}}>ZipTap.</Text>
 <Text style={{fontSize:22,color:c.muted}}>Scan. Shop. Go.</Text>
 <TouchableOpacity accessibilityRole="button" onPress={()=>navigation.navigate('UserAuth')} style={{backgroundColor:c.primary,borderRadius:14,padding:17,alignItems:'center',marginTop:20}}><Text style={{color:'#fff',fontWeight:'700'}}>Get started</Text></TouchableOpacity>
 <Text style={{color:c.muted,fontSize:12}}>Public demo · No real payments</Text>
 </View></ScreenWrapper>
}
