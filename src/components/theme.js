import React, {createContext,useContext,useEffect,useState} from 'react';
import {useColorScheme} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
// src/components/theme.js  –  ZipTap brand palette
// Primary brand: deep purple  #6C3CE1
export const COLORS = {
  primary:        '#40594F',
  primaryLight:   '#607D70',
  primaryBg:      'rgba(64,89,79,0.08)',
  primaryBorder:  'rgba(64,89,79,0.22)',
  bg:             '#F5F6F3',
  surface:        '#FFFFFF',
  surface2:       '#E9EDE8',
  border:         'rgba(0,0,0,0.07)',
  text:           '#202722',
  text2:          '#45534A',
  muted:          '#6B7280',
  amber:          '#D97706',
  amberBg:        'rgba(217,119,6,0.09)',
  amberBorder:    'rgba(217,119,6,0.25)',
  danger:         '#DC2626',
  dangerBg:       'rgba(220,38,38,0.07)',
  dangerBorder:   'rgba(220,38,38,0.2)',
  blue:           '#2563EB',
  blueBg:         'rgba(37,99,235,0.08)',
  green:          '#059669',
  greenBg:        'rgba(5,150,105,0.09)',
};

export const RADIUS = { sm:8, md:12, lg:14, xl:20, full:999 };
export const FONT   = { xs:10, sm:11, base:13, md:14, lg:16, xl:18, xxl:22, h1:28 };

const dark = {...COLORS, primary:'#678C78', primaryLight:'#A4C6B1', primaryBg:'#24372E', primaryBorder:'#405C4B', bg:'#111713', surface:'#1B231D', surface2:'#263129', border:'#36443A', text:'#EFF4EF', text2:'#CBD8CE', muted:'#A5B2A8', amber:'#F2BB73', amberBg:'#3C2E20', amberBorder:'#604729', danger:'#F59A9A', dangerBg:'#3D2525', dangerBorder:'#644040', blue:'#9DBDFF', blueBg:'#24354D', green:'#83D4A6', greenBg:'#203B2C'};
const ThemeContext=createContext({colors:COLORS,mode:'light',toggle:()=>{}});
export function ThemeProvider({children}){
 const system=useColorScheme(); const [choice,setChoice]=useState(null);
 useEffect(()=>{let alive=true;AsyncStorage.getItem('@zt_theme').then(v=>{if(alive&&(v==='light'||v==='dark'))setChoice(v)}).catch(()=>{});return()=>{alive=false}},[]);
 const mode=choice||(system==='dark'?'dark':'light');
 function toggle(){const next=mode==='dark'?'light':'dark';setChoice(next);AsyncStorage.setItem('@zt_theme',next).catch(()=>{});}
 return <ThemeContext.Provider value={{colors:mode==='dark'?dark:COLORS,mode,toggle}}>{children}</ThemeContext.Provider>;
}
export const useTheme=()=>useContext(ThemeContext);
