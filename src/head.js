import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
const $=i=>document.getElementById(i);
const fail=()=>{document.body.classList.add('no3d');$('load').remove()};
const boot=async()=>{
try{await Promise.race([document.fonts.load('900 64px Rubik'),new Promise(r=>setTimeout(r,2500))])}catch{}
let R;try{R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch{return fail()}
const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
