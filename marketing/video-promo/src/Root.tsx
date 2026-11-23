import React from 'react';
import { Composition } from 'remotion';
import { Promo, PROMO_DURATION } from './Promo';
import { Desayuno, Once, Ranking } from './Informativos';
import { Swaps, SWAPS_SLIDES } from './Swaps';
import { CocinaPromo, COCINA_DURATION } from './Cocina';

const V = { fps: 30, width: 1080, height: 1920 } as const;

export const Root: React.FC = () => (
  <>
    <Composition id="CaloruPromo" component={Promo} durationInFrames={PROMO_DURATION} {...V} />
    <Composition id="CocinaPro" component={CocinaPromo} durationInFrames={COCINA_DURATION} {...V} />
    <Composition id="CocinaProSinVoz" component={CocinaPromo} durationInFrames={COCINA_DURATION} defaultProps={{ voz: false }} {...V} />
    <Composition id="RankingChileno" component={Ranking.component} durationInFrames={Ranking.duration} {...V} />
    <Composition id="CuantoSumaTuOnce" component={Once.component} durationInFrames={Once.duration} {...V} />
    <Composition id="DesayunoProteina" component={Desayuno.component} durationInFrames={Desayuno.duration} {...V} />
    {/* Carrusel 4:5: cada frame es un slide */}
    <Composition id="CarruselAntojos" component={Swaps} durationInFrames={SWAPS_SLIDES} fps={1} width={1080} height={1350} />
  </>
);
