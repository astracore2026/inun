import { images } from "@/data/images";
import type { ProjectItem } from "@/data/types";

export const projects: ProjectItem[] = [
  {
    id: "liderstvo",
    key: "p1",
    image: "/images/projects/leadership-01.jpg",
    gallery: [
      { src: "/images/projects/leadership-01.jpg" },
      { src: "/images/projects/leadership-02.jpg" },
      { src: "/images/projects/leadership-03.jpg" },
      { src: "/images/projects/leadership-05.jpg" },
      { src: "/images/projects/assembly-01.jpg" },
      { src: images.projectLeadership },
    ],
  },
  {
    id: "shkoly",
    key: "p2",
    image: "/images/projects/school-01.jpg",
    gallery: [
      { src: "/images/projects/school-01.jpg" },
      { src: "/images/projects/school-03.jpg" },
      { src: "/images/projects/school-04.jpg" },
      { src: "/images/projects/school-06.jpg" },
      { src: "/images/projects/school-05.jpg" },
      { src: "/images/projects/school-07.jpg" },
      { src: images.summerSchool },
    ],
  },
  {
    id: "vydannia",
    key: "p3",
    image: images.handbook,
    gallery: [
      { src: images.handbook },
      { src: "/images/projects/studios-02.jpg", fit: "contain" },
      { src: "/images/projects/studios-01.jpg", fit: "contain" },
      { src: "/images/projects/school-06.jpg" },
    ],
  },
  {
    id: "yakist",
    key: "p4",
    image: "/images/projects/quality-01.jpg",
    gallery: [
      { src: "/images/projects/quality-01.jpg" },
      { src: "/images/projects/quality-02.jpg" },
      { src: "/images/projects/quality-03.jpg" },
      { src: images.board },
    ],
  },
  {
    id: "merezha",
    key: "p5",
    image: "/images/projects/assembly-01.jpg",
    gallery: [
      { src: "/images/projects/assembly-01.jpg" },
      { src: "/images/projects/network-01.jpg" },
      { src: "/images/projects/network-02.jpg" },
      { src: "/images/projects/network-03.jpg" },
      { src: "/images/projects/network-05.jpg" },
      { src: images.networkMap },
    ],
  },
  {
    id: "ekologiia",
    key: "p6",
    image: "/images/projects/eco-01.jpg",
    imageFit: "contain",
    gallery: [
      { src: "/images/projects/eco-01.jpg", fit: "contain" },
      { src: "/images/projects/eco-02.jpg", fit: "contain" },
      { src: "/images/projects/eco-03.jpg", fit: "contain" },
    ],
  },
];

export function getProjects() {
  return projects;
}

export function getProject(id: string) {
  return projects.find((project) => project.id === id);
}
