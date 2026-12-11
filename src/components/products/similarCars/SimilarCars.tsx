"use client";
import React, { useState, useEffect } from "react";
import { carType } from "@/types/typing";
import { getProducts } from "@/services/products";

//Page Components
import { ProductCard } from "@/components";
import SummaryTitle from "../summarytitle/SummaryTitle";

import styles from "./syles.module.css";

const shuffle = <T,>(items: T[]) => [...items].sort(() => 0.5 - Math.random());

const SimilarCars = ({ current }: { current?: carType }) => {
  const [selectedVehicles, setSelectedVehicles] = useState<carType[]>([]);

  useEffect(() => {
    let cancelled = false;

    getProducts()
      .then((all) => {
        const others = all.filter(
          (p) => p.id !== current?.id && p.lastAdded !== "Vendido"
        );
        const sameBrand = others.filter((p) => p.brand === current?.brand);
        const picks =
          sameBrand.length >= 3
            ? shuffle(sameBrand).slice(0, 3)
            : shuffle(others).slice(0, 3);
        if (!cancelled) setSelectedVehicles(picks);
      })
      .catch((err) => console.error(err));

    return () => {
      cancelled = true;
    };
  }, [current?.id, current?.brand]);

  if (selectedVehicles.length === 0) return null;

  return (
    <div className={styles.container}>
      <SummaryTitle title="Otros Vehiculos" />

      <div className={styles.grid}>
        {selectedVehicles.map((vehicle) => (
          <ProductCard key={vehicle.id} id={vehicle.id} attributes={vehicle} />
        ))}
      </div>
    </div>
  );
};

export default SimilarCars;
