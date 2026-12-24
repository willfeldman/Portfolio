export type Figure = { src: string; alt: string; width: number; height: number; caption?: string };

// One chapter of the longer story on a job or project page. Text is first person, one string per paragraph.
export type Chapter = { title: string; text: string[]; points?: string[]; figures?: Figure[] };
