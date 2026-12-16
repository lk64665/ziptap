import React,{createContext,useContext,useState,useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import {signInWithEmailAndPassword,createUserWithEmailAndPassword,updateProfile,onAuthStateChanged,signOut,sendPasswordResetEmail,GoogleAuthProvider,signInWithPopup} from 'firebase/auth';
import {auth} from '../firebase/firebaseConfig';
export const ADMIN_CODE=null;
const Context=createContext(null);
const key='@zt_guest_v2';
const profile=u=>u?{id:u.uid,email:u.email,name:u.displayName||u.email?.split('@')[0]||'User',zCoins:0}:null;
export function AuthProvider({children}){
 const [user,setUser]=useState(null),[isGuest,setGuest]=useState(false),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;const off=onAuthStateChanged(auth,async u=>{let guest=false;if(!u){try{guest=(await AsyncStorage.getItem(key))==='yes'}catch(e){}}if(active){setUser(profile(u));setGuest(guest);setLoading(false)}},()=>{if(active)setLoading(false)});return()=>{active=false;off()}},[]);
 async function clearGuest(){setGuest(false);try{await AsyncStorage.removeItem(key)}catch(e){}}
 async function loginWithEmail(email,password){await clearGuest();const r=await signInWithEmailAndPassword(auth,email.trim(),password);setUser(profile(r.user));return profile(r.user)}
 async function signup({email,password,firstName,lastName}){await clearGuest();const r=await createUserWithEmailAndPassword(auth,email.trim(),password);try{await updateProfile(r.user,{displayName:[firstName,lastName].filter(Boolean).join(' ')})}catch(e){}setUser(profile(r.user));return profile(r.user)}
 async function loginWithSocial(provider){if(provider!=='Google'||Platform.OS!=='web')throw Error('This provider is not configured on this platform.');await clearGuest();const r=await signInWithPopup(auth,new GoogleAuthProvider());setUser(profile(r.user));return profile(r.user)}
 async function resetPassword(email){await sendPasswordResetEmail(auth,email.trim())}
 async function loginAsGuest(){if(auth.currentUser)await signOut(auth);setUser(null);setGuest(true);try{await AsyncStorage.setItem(key,'yes')}catch(e){}}
 async function logout(){await clearGuest();await signOut(auth);setUser(null)}
 async function loginAsAdmin(){throw Error('Administrator access requires server authorization.')}
 async function updateZCoins(){/* Rewards require verified server-side orders. */}
 return <Context.Provider value={{user,isGuest,isAdmin:false,loading,displayName:isGuest?'Guest':user?.name||'',loginWithEmail,signup,loginWithSocial,resetPassword,loginAsGuest,logout,loginAsAdmin,updateZCoins}}>{children}</Context.Provider>
}
export const useAuth=()=>useContext(Context);
