import MindsetExperiments from './MindsetExperiments'
import { NOTES } from '@/content/home'
import './experiments.css'

export default function WhatMovesMe() {
  return (
    <section id="what-moves-me" aria-labelledby="notes-heading">
      <h2 id="notes-heading">{NOTES.title}<span aria-hidden="true">.</span></h2>
      <MindsetExperiments />
    </section>
  )
}
