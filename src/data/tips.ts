import type { Tip } from '@/domain';

export const tips: Tip[] = [
  {
    id: 'tire-pressure',
    title: 'Ciśnienie w oponach',
    body: 'Sprawdzaj je raz w miesiącu, na zimnych oponach. Zbyt niskie ciśnienie potrafi podnieść spalanie nawet o kilka procent.',
  },
  {
    id: 'winter-wipers',
    title: 'Pióra wycieraczek',
    body: 'Smugi na szybie to znak, że guma stwardniała. Zimą wymiana piór to 15 minut i dużo lepsza widoczność po zmroku.',
  },
  {
    id: 'dpf',
    title: 'Filtr DPF lubi trasę',
    body: 'Diesel jeżdżony tylko po mieście nie zdąży wypalić filtra cząstek stałych. Raz na kilka tygodni zrób 20 minut po drodze szybkiego ruchu.',
  },
  {
    id: 'battery-cold',
    title: 'Akumulator a mróz',
    body: 'W −10°C akumulator ma nawet o jedną trzecią mniej energii. Jeśli rozrusznik kręci leniwie, sprawdź napięcie, zanim zostaniesz pod domem.',
  },
  {
    id: 'oil-level',
    title: 'Poziom oleju',
    body: 'Mierz go na równym podłożu, kilka minut po zgaszeniu silnika. Olej powinien być między znacznikami MIN i MAX, najlepiej bliżej górnego.',
  },
  {
    id: 'brake-sound',
    title: 'Pisk przy hamowaniu',
    body: 'Metaliczny pisk często oznacza wskaźnik zużycia klocków. Nie zwlekaj: starte klocki szybko niszczą tarcze, a to już kilka razy droższa naprawa.',
  },
  {
    id: 'washer-fluid',
    title: 'Płyn do spryskiwaczy',
    body: 'Letni płyn zamarza już przy pierwszym przymrozku i może rozsadzić zbiornik. Zimowy wlej, zanim temperatura spadnie poniżej zera.',
  },
  {
    id: 'engine-warmup',
    title: 'Rozgrzewanie silnika',
    body: 'Nie rozgrzewaj silnika na postoju. Ruszaj po kilkunastu sekundach i przez pierwsze kilometry jedź spokojnie, bez wysokich obrotów.',
  },
];
