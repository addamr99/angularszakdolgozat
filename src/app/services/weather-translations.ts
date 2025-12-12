export const weatherDescriptionsHU: Record<string, string> = {
    'clear sky': 'derült égbolt',
    'few clouds': 'enyhén felhős',
    'scattered clouds': 'szórványos felhőzet',
    'broken clouds': 'erősen felhős',
    'overcast clouds': 'borult égbolt',
  
    'light rain': 'enyhe eső',
    'moderate rain': 'közepes eső',
    'heavy intensity rain': 'erős eső',
    'very heavy rain': 'nagyon erős eső',
    'extreme rain': 'szélsőséges esőzés',
  
    'freezing rain': 'ónos eső',
    'light snow': 'enyhe havazás',
    'snow': 'havazás',
  };
  
  export function translateDescription(desc?: string | null): string {
    if (!desc) return '';
    return weatherDescriptionsHU[desc] ?? desc;
  }
  
  export const dayNamesHU: Record<number, string> = {
    0: 'Vasárnap',
    1: 'Hétfő',
    2: 'Kedd',
    3: 'Szerda',
    4: 'Csütörtök',
    5: 'Péntek',
    6: 'Szombat',
  };
  
  export function getHungarianDayName(dateStr: string): string {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return dayNamesHU[date.getDay()] ?? dateStr;
  }
  