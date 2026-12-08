CREATE DATABASE boulangerie;
USE boulangerie;

CREATE TABLE utilisateurs (
    id INT(6) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(50) NOT NULL,
    prenom VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,
    role VARCHAR(20)
);

CREATE TABLE categories (
    id INT(6) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(50) NOT NULL
);

CREATE TABLE produits (
    id INT(6) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    prix DECIMAL(6,2) NOT NULL,
    image VARCHAR(255),
    id_categorie INT(6) UNSIGNED,
    FOREIGN KEY (id_categorie) REFERENCES categories(id)
);

CREATE TABLE commandes (
    id INT(6) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    id_utilisateur INT(6) UNSIGNED,
    statut VARCHAR(30),
    total DECIMAL(8,2),
    FOREIGN KEY (id_utilisateur) REFERENCES utilisateurs(id)
);

CREATE TABLE details_commande (
    id INT(6) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    id_commande INT(6) UNSIGNED,
    id_produit INT(6) UNSIGNED,
    quantite INT(4),
    prix_unitaire DECIMAL(6,2),
    FOREIGN KEY (id_commande) REFERENCES commandes(id),
    FOREIGN KEY (id_produit) REFERENCES produits(id)
);

INSERT INTO categories (nom) VALUES
('Pains'),
('Viennoiseries'),
('Patisseries');

INSERT INTO produits (nom, description, prix, image, id_categorie) VALUES
('Baguette tradition', 'Baguette artisanale a la farine de tradition', 1.20, 'baguette.jpg', 1),
('Pain de campagne', 'Pain au levain naturel, croute epaisse', 3.50, 'campagne.jpg', 1),
('Pain complet', 'Pain riche en fibres a la farine complete', 2.80, 'complet.jpg', 1),
('Croissant', 'Croissant pur beurre feuillete', 1.10, 'croissant.jpg', 2),
('Pain au chocolat', 'Viennoiserie au chocolat noir', 1.30, 'painchoco.jpg', 2),
('Chausson aux pommes', 'Feuillete garni de compote de pommes', 1.50, 'chausson.jpg', 2),
('Tarte au Daim', 'Tarte croustillante aux eclats de Daim et caramel', 2.50, 'tartedaim.jpg', 3),
('Tarte aux fraises', 'Tarte garnie de fraises fraiches', 4.00, 'tarte.jpg', 3),
('Millefeuille', 'Patisserie feuilletee a la creme vanille', 3.20, 'millefeuille.jpg', 3);

INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role) VALUES
('Admin', 'Boulangerie', 'admin@boulangerie.fr', '$2y$10$AnWyNyFzqqqU2SLpxIjfZO5mgXNrZ.zh8LwsMLwyVc9.ook9oLQfi', 'admin');
