// src/components/delivery/vehicles.js
// Vehicle id → icon, and a resolver for jobs that stored the vehicle name
// ("Motorbike") instead of its id ("motorbike").

import { Bike, Car, Footprints } from 'lucide-react';
import MotorbikeIcon from '../icons/MotorbikeIcon';
import { DELIVERY_VEHICLES } from '../../constants/delivery';

export const VEHICLE_ICONS = { bicycle: Bike, motorbike: MotorbikeIcon, car: Car, on_foot: Footprints };

export const resolveVehicleId = (vehicle) =>
  DELIVERY_VEHICLES.find((v) => v.id === vehicle || v.name === vehicle)?.id || '';

export const getVehicleIcon = (vehicle) => VEHICLE_ICONS[resolveVehicleId(vehicle)] || Car;
