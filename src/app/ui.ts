import { createContext, useContext } from 'react';

export interface Ui {
  openPlaces: () => void;
  openSettings: () => void;
}

export const UiContext = createContext<Ui>({ openPlaces: () => {}, openSettings: () => {} });
export const useUi = () => useContext(UiContext);
