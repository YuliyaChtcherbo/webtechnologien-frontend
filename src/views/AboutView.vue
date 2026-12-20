<template>
  <h1 class="h3 mb-3">Über den Urlaubsplaner</h1>
  <p>
    Mit dem Urlaubsplaner legst du deine Reisen mit Ziel und Zeitraum an. Private Reisen siehst nur
    du, öffentliche Reisen sehen alle, die eingeloggt sind.
  </p>
  <p>Erledigte Reisen kannst du markieren, und mit den Filtern behältst du den Überblick.</p>

  <!-- Kleine Palme vor der Abendsonne, nur zur Dekoration -->
  <svg class="palme d-block mx-auto mt-4" viewBox="0 0 120 120" aria-hidden="true">
    <circle class="sonne" cx="66" cy="58" r="30" />
    <ellipse class="insel" cx="56" cy="108" rx="40" ry="6" />
    <path class="stamm" d="M54 106 Q50 78 62 40" />
    <path class="blatt" d="M62 38 Q86 22 106 46 Q84 40 62 38 Z" />
    <path class="blatt" d="M62 38 Q78 12 100 16 Q80 26 62 38 Z" />
    <path class="blatt" d="M62 38 Q38 22 18 46 Q40 40 62 38 Z" />
    <path class="blatt" d="M62 38 Q46 12 24 16 Q44 26 62 38 Z" />
    <path class="blatt" d="M62 38 Q58 18 70 4 Q66 22 62 38 Z" />
  </svg>
</template>

<style scoped>
.palme {
  width: 120px;
  height: 120px;
}

.sonne {
  fill: var(--urlaub-gold);
}

.insel {
  fill: var(--urlaub-apricot);
}

.stamm {
  fill: none;
  stroke: var(--urlaub-lila-dunkel);
  stroke-width: 5;
  stroke-linecap: round;
}

.blatt {
  fill: var(--urlaub-lila);
}
</style>
