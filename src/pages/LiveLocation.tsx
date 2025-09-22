// src/pages/LiveLocationPage.tsx
import React, { useEffect, useState } from "react";
import { useBackend } from "../context/backendContext";
import { MapPin, Radio } from "lucide-react";

interface UserLocation {
  FirstName: string;
  LastName: string;
  lat: number;
  lng: number;
  address?: string;
}

const parseNumber = (value: any): number => {
  if (typeof value === "number") return value;
  if (typeof value === "string") return parseFloat(value);
  if (value && typeof value === "object" && "$numberDecimal" in value) {
    return parseFloat(value.$numberDecimal);
  }
  return NaN;
};

const LiveLocation: React.FC = () => {
  const [locations, setLocations] = useState<UserLocation[]>([]);
  const { getLiveLocations } = useBackend();

  const getAddressFromCoords = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
      );
      const data = await res.json();
      return data.display_name || "Unknown location";
    } catch {
      return "Unknown location";
    }
  };

  const fetchLocations = async () => {
    try {
      const response = (await getLiveLocations()) as {
        success: boolean;
        employeeIDs: any[];
      };

      if (!response.success || !Array.isArray(response.employeeIDs)) return;

      const updatedData = await Promise.all(
        response.employeeIDs.map(async (user: any) => {
          const latNum = parseNumber(user.lat);
          const lngNum = parseNumber(user.lng);

          return {
            FirstName: user.FirstName,
            LastName: user.LastName,
            lat: latNum,
            lng: lngNum,
            address:
              !isNaN(latNum) && !isNaN(lngNum)
                ? await getAddressFromCoords(latNum, lngNum)
                : "Invalid coordinates",
          };
        })
      );

      setLocations(updatedData);
    } catch (error) {
      console.error("Error fetching live locations:", error);
    }
  };

  useEffect(() => {
    fetchLocations();
    const interval = setInterval(fetchLocations, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-8 min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="relative">
          <MapPin className="w-8 h-8 text-blue-600" />
          <span className="absolute -top-1 -right-1 h-3 w-3 bg-green-500 rounded-full animate-ping"></span>
          <span className="absolute -top-1 -right-1 h-3 w-3 bg-green-500 rounded-full"></span>
        </div>
        <h1 className="text-4xl font-extrabold text-gray-800 flex items-center gap-2">
          Live Locations
          <Radio className="text-red-500 animate-pulse w-6 h-6" />
        </h1>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl shadow-lg border border-gray-200">
        <table className="min-w-full border-collapse">
          <thead style={{ backgroundColor: "#1E2939" }}>
            <tr>
              <th className="py-4 px-6 text-left font-semibold uppercase text-sm text-white">
                Employee Name
              </th>
              <th className="py-4 px-6 text-left font-semibold uppercase text-sm text-white">
                Live Coordinates
              </th>
              <th className="py-4 px-6 text-left font-semibold uppercase text-sm text-white">
                Address
              </th>
            </tr>
          </thead>
          <tbody>
            {locations.map((user, index) => (
              <tr key={index} className="transition hover:bg-gray-100">
                <td className="py-4 px-6 text-gray-800 font-medium flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-500" />
                  {user.FirstName} {user.LastName}
                </td>
                <td className="py-4 px-6 text-blue-600 underline cursor-pointer">
                  {!isNaN(user.lat) && !isNaN(user.lng) ? (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${user.lat},${user.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {`${user.lat.toFixed(5)}, ${user.lng.toFixed(5)}`}
                    </a>
                  ) : (
                    <span className="text-gray-500">Invalid coordinates</span>
                  )}
                </td>
                <td className="py-4 px-6 text-gray-600">{user.address}</td>
              </tr>
            ))}

            {locations.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="py-6 text-center text-gray-500 italic"
                >
                  No live locations available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Refresh Note */}
      <p className="mt-4 text-sm text-gray-500 italic">
        Data updates every 30 seconds automatically.
      </p>
    </div>
  );
};

export default LiveLocation;
