import React,{useState,useRef} from 'react';
import {View,Text,TextInput,Pressable,ScrollView,Platform,ActivityIndicator,KeyboardAvoidingView} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from '../components/theme';
import {useAuth} from '../context/AuthContext';
import ScreenWrapper from '../components/ScreenWrapper';
export default function UserAuthScreen(){
 const {colors:c}=useTheme();const {loginWithEmail,signup,loginWithSocial,resetPassword,loginAsGuest}=useAuth();
 const [mode,setMode]=useState('login'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState(''),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[success,setSuccess]=useState(false);
 const lock=useRef(false);
 async function run(action){if(lock.current)return;lock.current=true;setBusy(true);setMessage('');setSuccess(false);try{await action()}catch(e){const errors={'auth/operation-not-allowed':'This sign-in provider must be enabled in Firebase.','auth/unauthorized-domain':'This website must be authorized in Firebase.','auth/invalid-credential':'Incorrect email or password.','auth/email-already-in-use':'An account with this email already exists.','auth/network-request-failed':'Network error. Please retry.','auth/popup-blocked':'Allow popups in your browser and retry.','auth/popup-closed-by-user':'Google sign-in was cancelled.'};setMessage(errors[e.code]||e.message||'Please try again.')}finally{lock.current=false;setBusy(false)}}
 function submit(){run(async()=>{if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))throw Error('Enter a valid email address.');if(mode==='reset'){await resetPassword(email);setSuccess(true);setMessage('If an account exists, check your inbox for a reset link.');return}if(!password)throw Error('Enter your password.');if(mode==='signup'){if(!name.trim())throw Error('Enter your name.');if(password.length<8)throw Error('Use at least 8 characters.');await signup({email,password,firstName:name.trim()})}else await loginWithEmail(email,password)})}
 function change(next){setMode(next);setMessage('');setSuccess(false)}
 const input={color:c.text,backgroundColor:c.surface,borderWidth:1,borderColor:c.border,borderRadius:12,padding:14,fontSize:16,minHeight:52};
 const button=(label,fn,primary=false)=><Pressable accessibilityRole="button" disabled={busy} onPress={fn} style={({pressed})=>({padding:15,borderRadius:12,borderWidth:1,borderColor:primary?c.primary:c.border,backgroundColor:primary?c.primary:c.surface,alignItems:'center',opacity:busy ? 0.55 : pressed ? 0.8 : 1})}><Text style={{fontWeight:'600',color:primary?'#fff':c.text,fontSize:15}}>{label}</Text></Pressable>;
 return <ScreenWrapper><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{flexGrow:1,justifyContent:'center',padding:24}}><View style={{width:'100%',maxWidth:420,alignSelf:'center',gap:15}}>
 <LegalNotice color={c.text}/>
 <Ionicons name="flash-outline" size={38} color={c.primary}/>
 <Text style={{fontSize:34,fontWeight:'700',letterSpacing:-1,color:c.text}}>{mode==='signup'?'Create account':mode==='reset'?'Reset password':'Welcome back.'}</Text>
 <Text style={{color:c.muted,fontSize:15}}>Shopping, simplified.</Text>
 {mode==='signup'&&<TextInput accessibilityLabel="Name" placeholder="Your name" placeholderTextColor={c.muted} value={name} onChangeText={setName} style={input} autoComplete="name"/>}
 <TextInput accessibilityLabel="Email address" placeholder="Email address" placeholderTextColor={c.muted} value={email} onChangeText={setEmail} style={input} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email"/>
 {mode!=='reset'&&<View style={{flexDirection:'row',alignItems:'center',gap:8}}><TextInput accessibilityLabel="Password" placeholder="Password" placeholderTextColor={c.muted} value={password} onChangeText={setPassword} style={[input,{flex:1}]} secureTextEntry={!show} autoCapitalize="none" autoComplete={mode==='signup'?'new-password':'current-password'} onSubmitEditing={submit}/><Pressable accessibilityRole="button" accessibilityLabel={show?'Hide password':'Show password'} onPress={()=>setShow(!show)} style={{padding:12}}><Ionicons name={show?'eye-off-outline':'eye-outline'} size={23} color={c.muted}/></Pressable></View>}
 {!!message&&<Text accessibilityLiveRegion="polite" style={{color:success?c.green:c.danger,lineHeight:21}}>{message}</Text>}
 {button(busy?'Please wait…':mode==='signup'?'Create account':mode==='reset'?'Send reset link':'Sign in',submit,true)}
 {busy&&<ActivityIndicator color={c.primary}/>}
 {mode==='login'&&Platform.OS==='web'&&button('Continue with Google',()=>run(()=>loginWithSocial('Google')))}
 {mode==='login'&&button('Forgot password?',()=>change('reset'))}
 {button(mode==='login'?'Create an account':'Back to sign in',()=>change(mode==='login'?'signup':'login'))}
 {button('Continue as guest',()=>run(loginAsGuest))}
 </View></ScrollView></KeyboardAvoidingView></ScreenWrapper>;
}

function LegalNotice({color}) {
 const [open,setOpen]=useState(false);
 return <View><Pressable accessibilityRole="button" accessibilityState={{expanded:open}} onPress={()=>setOpen(!open)}><Text style={{color,paddingVertical:12,textDecorationLine:"underline"}}>Privacy and terms · draft</Text></Pressable>{open && <Text selectable style={{color,lineHeight:21}}>{"Privacy policy — Firebase Authentication processes sign-in details for account access. Google receives sign-in requests if selected. Guest mode saves a device preference. Cart and order data can remain after sign-out. Removing the app does not close a Firebase account.\n\nStorage and marketing — Session storage and device settings support requested features. Using this app does not opt you into promotions. Manage website cookies in browser settings.\n\nTerms and conditions — Checkout is a prototype. Do not enter real payment details or use the screen as proof of purchase. Confirm prices and payment at the store. Respect others’ privacy and licences. Do not access another person’s data without permission. These terms do not authorise recurring charges.\n\nAccess, correction or deletion — Email Contactlakshaybansal@gmail.com with the app name and your request. Never send passwords or access tokens."}</Text>}</View>;
}
