export type PersonPhone = {
  display: string;
  tel: string;
};

export type Person = {
  slug: string;
  name: string;
  role: string;
  workplace: string;
  city: string;
  cityId: string | null;
  email: string;
  emailAlt: string;
  phone: PersonPhone[];
  birth: string;
  photo: string;
  joined: string;
  basis: string;
  presidium: boolean;
  board: boolean;
};

export type CityFeaturedPerson = readonly [name: string, orgUk: string, orgEn: string];

export type City = {
  id: string;
  name: string;
  nameEn: string;
  lat: number;
  lng: number;
  count: number;
  people: CityFeaturedPerson[];
};

export type NewsItem = {
  slug: string;
  image: string;
  width: number;
  height: number;
  imageFit?: "cover" | "contain";
  facebook: string;
  createdAt: string;
  message: string;
};

export type ProjectSlide = {
  src: string;
  fit?: "cover" | "contain";
};

export type ProjectItem = {
  id: string;
  key: "p1" | "p2" | "p3" | "p4" | "p5" | "p6";
  image: string;
  imageFit?: "cover" | "contain";
  gallery: ProjectSlide[];
};
