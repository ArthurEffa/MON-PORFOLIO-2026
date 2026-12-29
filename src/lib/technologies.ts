import claude from "@/assets/technology-claude-color.svg.asset.json";
import django from "@/assets/technology-django-color.svg.asset.json";
import flutter from "@/assets/technology-flutter-color.svg";
import githubActions from "@/assets/technology-githubactions-color.svg.asset.json";
import googleCloud from "@/assets/technology-googlecloud-color.svg.asset.json";
import huggingFace from "@/assets/technology-huggingface-color.svg.asset.json";
import javascript from "@/assets/technology-javascript-color.svg";
import langchain from "@/assets/technology-langchain-color.svg.asset.json";
import make from "@/assets/technology-make-color.svg.asset.json";
import mysql from "@/assets/technology-mysql-color.svg.asset.json";
import n8n from "@/assets/technology-n8n-color.svg.asset.json";
import nextJs from "@/assets/technology-nextdotjs-color.svg.asset.json";
import php from "@/assets/technology-php-color.svg.asset.json";
import postgresql from "@/assets/technology-postgresql-color.svg.asset.json";
import python from "@/assets/technology-python-color.svg.asset.json";
import react from "@/assets/technology-react-color.svg";
import supabase from "@/assets/technology-supabase-color.svg.asset.json";
import swagger from "@/assets/technology-swagger-color.svg.asset.json";
import typescript from "@/assets/technology-typescript-color.svg";
import vite from "@/assets/technology-vite-color.svg";

const logos = new Map([
  ["claude", claude.url],
  ["django", django.url],
  ["django rest framework", django.url],
  ["flutter", flutter],
  ["github actions", githubActions.url],
  ["google cloud", googleCloud.url],
  ["hugging face", huggingFace.url],
  ["javascript", javascript],
  ["langchain", langchain.url],
  ["make", make.url],
  ["mysql", mysql.url],
  ["n8n", n8n.url],
  ["next.js", nextJs.url],
  ["php", php.url],
  ["postgresql", postgresql.url],
  ["python", python.url],
  ["react", react],
  ["supabase", supabase.url],
  ["swagger", swagger.url],
  ["typescript", typescript],
  ["vite", vite],
]);

// Named by the owner for the featured projects, whose stored lists hold tasks and methods.
const namedByOwner = new Map([
  ["minerva-hq", ["Supabase", "PostgreSQL", "LLM", "Copilot AI"]],
  ["safewings-gestock", ["Supabase", "PostgreSQL", "MySQL", "RAG", "LLM"]],
  ["droo-vtc", ["Flutter", "Supabase", "PostgreSQL"]],
  ["sentinelle-uptime", ["React", "TypeScript", "JavaScript", "Vite", "Supabase", "PostgreSQL"]],
]);

// A technology without an official logo keeps its name alone.
export function projectTechnologies(project: { id: string; tools: string[] }) {
  return (namedByOwner.get(project.id) ?? project.tools).map((name) => ({ name, logo: logos.get(name.toLowerCase()) }));
}
