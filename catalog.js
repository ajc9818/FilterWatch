// FilterWatch Data Layer: Catalog with Poster Thumbnails & Color-Matched Card Themes
const STREAMING_CATALOG = [
  {
    id: 1,
    title: "Interstellar",
    year: 2014,
    type: "Movie",
    genre: "Sci-Fi / Drama",
    themeColor: "#1e3a8a",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/496/1240560.jpg",
    posterLabel: "SPACE ODYSSEY",
    availability: [
      { platform: "Paramount+", tier: "sub", label: "Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$3.99" },
      { platform: "Apple TV+", tier: "rent", label: "Rent", price: "$3.99" }
    ]
  },
  {
    id: 2,
    title: "Breaking Bad",
    year: 2008,
    type: "TV Show",
    genre: "Crime / Drama",
    themeColor: "#14532d",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/501/1253519.jpg",
    posterLabel: "ALBUQUERQUE",
    availability: [
      { platform: "Netflix", tier: "sub", label: "Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Buy", price: "$14.99" }
    ]
  },
  {
    id: 3,
    title: "The Dark Knight",
    year: 2008,
    type: "Movie",
    genre: "Action / Crime",
    themeColor: "#1e293b",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/0/137.jpg",
    posterLabel: "GOTHAM",
    availability: [
      { platform: "Max", tier: "sub", label: "Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$3.99" }
    ]
  },
  {
    id: 4,
    title: "The Bear",
    year: 2022,
    type: "TV Show",
    genre: "Drama / Comedy",
    themeColor: "#1d4ed8",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/520/1301980.jpg",
    posterLabel: "CHICAGO KITCHEN",
    availability: [
      { platform: "Hulu", tier: "sub", label: "Sub", price: "$0.00" },
      { platform: "Disney+", tier: "sub", label: "Bundle", price: "$0.00" }
    ]
  },
  {
    id: 5,
    title: "Dune: Part Two",
    year: 2024,
    type: "Movie",
    genre: "Sci-Fi / Adventure",
    themeColor: "#9a3412",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/539/1348321.jpg",
    posterLabel: "ARRAKIS",
    availability: [
      { platform: "Max", tier: "sub", label: "Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$5.99" },
      { platform: "Apple TV+", tier: "rent", label: "Rent", price: "$5.99" }
    ]
  },
  {
    id: 6,
    title: "The Office",
    year: 2005,
    type: "TV Show",
    genre: "Comedy",
    themeColor: "#0369a1",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/481/1204342.jpg",
    posterLabel: "SCRANTON",
    availability: [
      { platform: "Peacock", tier: "sub", label: "Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Buy", price: "$1.99/ep" }
    ]
  },
  {
    id: 7,
    title: "John Wick",
    year: 2014,
    type: "Movie",
    genre: "Action / Thriller",
    themeColor: "#6b21a8",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/477/1194851.jpg",
    posterLabel: "CONTINENTAL",
    availability: [
      { platform: "Tubi", tier: "free", label: "FREE", price: "Free" },
      { platform: "Peacock", tier: "sub", label: "Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$3.99" }
    ]
  },
  {
    id: 8,
    title: "Attack on Titan",
    year: 2013,
    type: "TV Show",
    genre: "Anime / Action",
    themeColor: "#7f1d1d",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/484/1211329.jpg",
    posterLabel: "PARADIS",
    availability: [
      { platform: "Crunchyroll", tier: "sub", label: "Sub", price: "$0.00" },
      { platform: "Hulu", tier: "sub", label: "Sub", price: "$0.00" }
    ]
  },
  {
    id: 9,
    title: "Spider-Man: Across the Spider-Verse",
    year: 2023,
    type: "Movie",
    genre: "Animation / Action",
    themeColor: "#be123c",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/204/510345.jpg",
    posterLabel: "MULTIVERSE",
    availability: [
      { platform: "Netflix", tier: "sub", label: "Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$3.99" }
    ]
  },
  {
    id: 10,
    title: "Kitchen Nightmares",
    year: 2007,
    type: "TV Show",
    genre: "Reality",
    themeColor: "#b91c1c",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/477/1194158.jpg",
    posterLabel: "CHEF RAMSAY",
    availability: [
      { platform: "Tubi", tier: "free", label: "FREE", price: "Free" },
      { platform: "Pluto TV", tier: "free", label: "FREE", price: "Free" },
      { platform: "Hulu", tier: "sub", label: "Sub", price: "$0.00" }
    ]
  },
  {
    id: 11,
    title: "Severance",
    year: 2022,
    type: "TV Show",
    genre: "Sci-Fi / Thriller",
    themeColor: "#0f766e",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/550/1376444.jpg",
    posterLabel: "LUMON",
    availability: [
      { platform: "Apple TV+", tier: "sub", label: "Sub", price: "$0.00" }
    ]
  },
  {
    id: 12,
    title: "The Truman Show",
    year: 1998,
    type: "Movie",
    genre: "Comedy / Drama",
    themeColor: "#0284c7",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/1/2842.jpg",
    posterLabel: "SEAHAVEN",
    availability: [
      { platform: "Pluto TV", tier: "free", label: "FREE", price: "Free" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$3.99" }
    ]
  },
  {
    id: 13,
    title: "Stranger Things",
    year: 2016,
    type: "TV Show",
    genre: "Sci-Fi / Horror",
    themeColor: "#991b1b",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/396/991288.jpg",
    posterLabel: "HAWKINS",
    availability: [
      { platform: "Netflix", tier: "sub", label: "Sub", price: "$0.00" }
    ]
  },
  {
    id: 14,
    title: "Oppenheimer",
    year: 2023,
    type: "Movie",
    genre: "Biography / Drama",
    themeColor: "#b45309",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/13/33202.jpg",
    posterLabel: "LOS ALAMOS",
    availability: [
      { platform: "Peacock", tier: "sub", label: "Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$5.99" }
    ]
  },
  {
    id: 15,
    title: "The Mandalorian",
    year: 2019,
    type: "TV Show",
    genre: "Sci-Fi / Action",
    themeColor: "#4338ca",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/501/1253498.jpg",
    posterLabel: "STAR WARS",
    availability: [
      { platform: "Disney+", tier: "sub", label: "Sub", price: "$0.00" }
    ]
  },
  {
    id: 16,
    title: "Inception",
    year: 2010,
    type: "Movie",
    genre: "Sci-Fi / Action",
    themeColor: "#155e75",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/61/153165.jpg",
    posterLabel: "DREAMSCAPE",
    availability: [
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$3.99" },
      { platform: "Apple TV+", tier: "rent", label: "Rent", price: "$3.99" }
    ]
  },
  {
    id: 17,
    title: "The Boys",
    year: 2019,
    type: "TV Show",
    genre: "Action / Sci-Fi",
    themeColor: "#1e40af",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/519/1297719.jpg",
    posterLabel: "VOUGHT",
    availability: [
      { platform: "Prime Video", tier: "sub", label: "Sub", price: "$0.00" }
    ]
  },
  {
    id: 18,
    title: "Parasite",
    year: 2019,
    type: "Movie",
    genre: "Thriller / Drama",
    themeColor: "#065f46",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/31/78286.jpg",
    posterLabel: "SEOUL",
    availability: [
      { platform: "Tubi", tier: "free", label: "FREE", price: "Free" },
      { platform: "Max", tier: "sub", label: "Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$3.99" }
    ]
  }
];
