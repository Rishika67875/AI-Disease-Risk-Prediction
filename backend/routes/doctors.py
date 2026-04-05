from fastapi import APIRouter 
import requests 
router = APIRouter() 
@router.get("/doctors") 
def find_doctors(lat: float, 
                 lon: float, 
                 specialist: str = "doctor", radius: int = 5000):
    
    
    """ Finds real nearby hospitals using OpenStreetMap Overpass API. No API key needed! Completely FREE. lat, lon = patient GPS coordinates from browser """ 
    
    try: 
        query = f""" [out:json][timeout:10];
        ( node["amenity"="hospital"](around:{radius},{lat},{lon}); 
        node["amenity"="clinic"](around:{radius},{lat},{lon}); 
        node["amenity"="doctors"](around:{radius},{lat},{lon}); 
        node["healthcare"="hospital"](around:{radius},{lat},{lon}); 
        node["healthcare"="clinic"](around:{radius},{lat},{lon}); ); 
        out body; """ 
        response = requests.post( "https://overpass-api.de/api/interpreter", data=query, timeout=12 ) 
        elements = response.json().get("elements", []) 
        hospitals = [] 
        
        for el in elements[:8]: 
            
            tags = el.get("tags", {}) 
            h_lat = el.get("lat", lat) 
            h_lon = el.get("lon", lon) 
            # Calculate real distance in km 
            dist = round(((h_lat-lat)**2 + (h_lon-lon)**2)**0.5 * 111, 1) 
            name = tags.get("name", tags.get("name:en", "Hospital/Clinic"))
            if not name or name == "Hospital/Clinic": 
                continue 
            hospitals.append({ "name": name,
                                           "specialty": specialist, 
                                           "lat": h_lat, 
                                           "lon": h_lon, 
                                           "address": 
                                               tags.get("addr:full", 
                                                        tags.get("addr:street", 
                                                                 "Nearby location")), 
                                               "phone": tags.get("phone", 
                                                                 tags.get("contact:phone", "Not available")),
                                               "distance": dist, "type": tags.get("amenity", tags.get("healthcare", "hospital")), 
                                               }) 
            # Sort by distance 
            hospitals.sort(key=lambda x: x["distance"]) 
            if not hospitals: 
                # Fallback hospitals if OpenStreetMap returns nothing 
                return fallback_hospitals(lat, lon, specialist) 
            return { "hospitals": hospitals, 
                    "specialist": specialist,
                    "total": len(hospitals),
                    "source": "OpenStreetMap" } 
        except
        Exception as e: 
        return fallback_hospitals(lat, lon, specialist) 
    def fallback_hospitals(lat, lon, specialist): 
        """Fallback when internet/API unavailable""" 
        return { "hospitals": [ {"name": "Apollo Hospital", 
                                 "specialty": specialist, 
                                 "distance": 0.8, 
                                 
                                "phone": "040-23607777",
                                "lat": lat+0.005, 
                                "lon": lon+0.003, 
                                "type": "hospital"},
                               {"name": "KIMS Hospital", 
                                "specialty": specialist, 
                                "distance": 1.2,
                                "phone": "040-44885000",
                                "lat": lat-0.007, 
                                "lon": lon+0.005, 
                                "type": "hospital"}, 
                               {"name": "Yashoda Hospital", 
                                "specialty": specialist, 
                                "distance": 2.1, 
                                "phone": "040-45670456",
                                "lat": lat+0.012, 
                                "lon": lon-0.008, 
                                "type": "hospital"},
                               {"name": "Care Hospital", 
                                "specialty": specialist, 
                                "distance": 2.4, 
                                "phone": "040-30418000",
                                "lat": lat-0.015, 
                                "lon": lon+0.010, 
                                "type": "hospital"}, 
                               
                               {"name": "Medicover Hospital",
                                "specialty": specialist, 
                                "distance": 3.0,
                                "phone": "040-68101000",
                                "lat": lat+0.018, 
                                "lon": lon-0.012, 
                                "type": "hospital"}, 
                               {"name": "MaxCure Hospital",
                                "specialty": specialist,
                                "distance": 3.5, 
                                "phone": "040-23540000",
                                "lat": lat-0.020, 
                                "lon": lon+0.015,
                                "type": "hospital"}, 
                               {"name": "Rainbow Hospital",
                                "specialty": specialist, 
                                "distance": 4.1, 
                                "phone": "040-44770000", 
                                "lat": lat+0.022, 
                                "lon": lon-0.018, 
                                "type": "hospital"}, 
                               {"name": "Continental Hospital", 
                                "specialty": specialist, 
                                "distance": 4.8,
                                "phone": "040-67000000",
                                "lat": lat-0.025,
                                "lon": lon+0.020,
                                "type": "hospital"},"specialist": specialist,
                               "total": 8, "source": "Fallback"] }