export { cities, getCities, getCity, getCityName } from "@/data/cities";
export { ukraineGeo, ukraineOblastsGeo } from "@/data/geo";
export { images } from "@/data/images";
export {
  aboutBoard,
  aboutPresidium,
  leadershipOrgs,
} from "@/data/leadership";
export type { LeadershipEntry, LeadershipOrg } from "@/data/leadership";
export { getFacebookNews as getNews, getFacebookNewsItem as getNewsItem } from "@/lib/facebook-news";
export {
  getBoard,
  getMemberCities,
  getPeople,
  getPeopleByCity,
  getPerson,
  getPresidium,
  people,
  personInitials,
  personSurname,
  shortPersonName,
} from "@/data/people";
export { getProject, getProjects, projects } from "@/data/projects";
export type {
  City,
  CityFeaturedPerson,
  NewsItem,
  Person,
  PersonPhone,
  ProjectItem,
  ProjectSlide,
} from "@/data/types";
