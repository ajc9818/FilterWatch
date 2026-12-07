// FilterWatch Data Layer: Curated Catalog with HBO Max, Add-On Tiers & Verified Posters
const STREAMING_CATALOG = [
  {
    id: 1,
    title: "Interstellar",
    year: 2014,
    type: "Movie",
    genre: "Sci-Fi / Drama",
    themeColor: "#1e3a8a",
    poster: "https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg",
    availability: [
      { platform: "Paramount+", tier: "sub", label: "Base Sub", price: "$0.00" },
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
    availability: [
      { platform: "Netflix", tier: "sub", label: "Base Sub", price: "$0.00" },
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
    poster: "https://upload.wikimedia.org/wikipedia/en/1/1c/The_Dark_Knight_%282008_film%29.jpg",
    availability: [
      { platform: "HBO Max", tier: "sub", label: "Base Sub", price: "$0.00" },
      { platform: "Hulu", tier: "addon", label: "HBO Max Add-On", price: "+$10.99/mo" },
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
    availability: [
      { platform: "Hulu", tier: "sub", label: "Base Sub", price: "$0.00" },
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
    poster: "https://upload.wikimedia.org/wikipedia/en/5/52/Dune_Part_Two_poster.jpeg",
    availability: [
      { platform: "HBO Max", tier: "sub", label: "Base Sub", price: "$0.00" },
      { platform: "Hulu", tier: "addon", label: "HBO Max Add-On", price: "+$10.99/mo" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$5.99" }
    ]
  },
  {
    id: 6,
    title: "The Big Bang Theory",
    year: 2007,
    type: "TV Show",
    genre: "Comedy / Sitcom",
    themeColor: "#b45309",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/173/433868.jpg",
    availability: [
      { platform: "HBO Max", tier: "sub", label: "Base Sub", price: "$0.00" },
      { platform: "Hulu", tier: "addon", label: "Requires HBO Max Add-On", price: "+$10.99/mo" },
      { platform: "Prime Video", tier: "rent", label: "Buy Season", price: "$14.99" }
    ]
  },
  {
    id: 7,
    title: "The Office",
    year: 2005,
    type: "TV Show",
    genre: "Comedy",
    themeColor: "#0369a1",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/481/1204342.jpg",
    availability: [
      { platform: "Peacock", tier: "sub", label: "Base Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Buy", price: "$1.99/ep" }
    ]
  },
  {
    id: 8,
    title: "John Wick",
    year: 2014,
    type: "Movie",
    genre: "Action / Thriller",
    themeColor: "#6b21a8",
    poster: "https://upload.wikimedia.org/wikipedia/en/9/98/John_Wick_TeaserPoster.jpg",
    availability: [
      { platform: "Tubi", tier: "free", label: "FREE", price: "Free" },
      { platform: "Peacock", tier: "sub", label: "Base Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$3.99" }
    ]
  },
  {
    id: 9,
    title: "Attack on Titan",
    year: 2013,
    type: "TV Show",
    genre: "Anime / Action",
    themeColor: "#7f1d1d",
    poster: "https://static.tvmaze.com/uploads/images/medium_portrait/484/1211329.jpg",
    availability: [
      { platform: "Crunchyroll", tier: "sub", label: "Base Sub", price: "$0.00" },
      { platform: "Hulu", tier: "sub", label: "Base Sub", price: "$0.00" }
    ]
  },
  {
    id: 10,
    title: "Spider-Man: Across the Spider-Verse",
    year: 2023,
    type: "Movie",
    genre: "Animation / Action",
    themeColor: "#be123c",
    poster: "https://upload.wikimedia.org/wikipedia/en/b/b4/Spider-Man-_Across_the_Spider-Verse_poster.jpg",
    availability: [
      { platform: "Netflix", tier: "sub", label: "Base Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$3.99" }
    ]
  },
  {
    id: 11,
    title: "Spider-Man: No Way Home",
    year: 2021,
    type: "Movie",
    genre: "Action / Sci-Fi",
    themeColor: "#b91c1c",
    poster: "https://upload.wikimedia.org/wikipedia/en/0/00/Spider-Man_No_Way_Home_poster.jpg",
    availability: [
      { platform: "Disney+", tier: "sub", label: "Base Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$3.99" },
      { platform: "Apple TV+", tier: "rent", label: "Rent", price: "$3.99" }
    ]
  },
  {
    id: 12,
    title: "Kitchen Nightmares",
    year: 2007,
    type: "TV Show",
    genre: "Reality",
    themeColor: "#b91c1c",
    poster: "",
    availability: [
      { platform: "Tubi", tier: "free", label: "FREE", price: "Free" },
      { platform: "Pluto TV", tier: "free", label: "FREE", price: "Free" },
      { platform: "Hulu", tier: "sub", label: "Base Sub", price: "$0.00" }
    ]
  },
  {
    id: 13,
    title: "Severance",
    year: 2022,
    type: "TV Show",
    genre: "Sci-Fi / Thriller",
    themeColor: "#0f766e",
    poster: "",
    availability: [
      { platform: "Apple TV+", tier: "sub", label: "Base Sub", price: "$0.00" }
    ]
  },
  {
    id: 14,
    title: "The Truman Show",
    year: 1998,
    type: "Movie",
    genre: "Comedy / Drama",
    themeColor: "#0284c7",
    poster: "https://upload.wikimedia.org/wikipedia/en/c/cd/Trumanshow.jpg",
    availability: [
      { platform: "Pluto TV", tier: "free", label: "FREE", price: "Free" },
      { platform: "Prime Video", tier: "addon", label: "Paramount+ Add-On", price: "+$7.99/mo" },
      { platform: "Apple TV+", tier: "rent", label: "Rent", price: "$3.99" }
    ]
  },
  {
    id: 15,
    title: "Stranger Things",
    year: 2016,
    type: "TV Show",
    genre: "Sci-Fi / Horror",
    themeColor: "#991b1b",
    poster: "",
    availability: [
      { platform: "Netflix", tier: "sub", label: "Base Sub", price: "$0.00" }
    ]
  },
  {
    id: 16,
    title: "Oppenheimer",
    year: 2023,
    type: "Movie",
    genre: "Biography / Drama",
    themeColor: "#b45309",
    poster: "https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_%28film%29.jpg",
    availability: [
      { platform: "Peacock", tier: "sub", label: "Base Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$5.99" }
    ]
  },
  {
    id: 17,
    title: "The Mandalorian",
    year: 2019,
    type: "TV Show",
    genre: "Sci-Fi / Action",
    themeColor: "#4338ca",
    poster: "",
    availability: [
      { platform: "Disney+", tier: "sub", label: "Base Sub", price: "$0.00" }
    ]
  },
  {
    id: 18,
    title: "Inception",
    year: 2010,
    type: "Movie",
    genre: "Sci-Fi / Action",
    themeColor: "#155e75",
    poster: "https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg",
    availability: [
      { platform: "HBO Max", tier: "sub", label: "Base Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$3.99" },
      { platform: "Apple TV+", tier: "rent", label: "Rent", price: "$3.99" }
    ]
  },
  {
    id: 19,
    title: "The Boys",
    year: 2019,
    type: "TV Show",
    genre: "Action / Sci-Fi",
    themeColor: "#1e40af",
    poster: "",
    availability: [
      { platform: "Prime Video", tier: "sub", label: "Base Sub", price: "$0.00" }
    ]
  },
  {
    id: 20,
    title: "Parasite",
    year: 2019,
    type: "Movie",
    genre: "Thriller / Drama",
    themeColor: "#065f46",
    poster: "https://upload.wikimedia.org/wikipedia/en/5/53/Parasite_%282019_film%29.png",
    availability: [
      { platform: "Tubi", tier: "free", label: "FREE", price: "Free" },
      { platform: "HBO Max", tier: "sub", label: "Base Sub", price: "$0.00" },
      { platform: "Prime Video", tier: "rent", label: "Rent", price: "$3.99" }
    ]
  }
];
