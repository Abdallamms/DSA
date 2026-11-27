create database Concessionaria;
Use Concessionaria;

CREATE TABLE Tipo_Veiculo (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50) NOT NULL UNIQUE 
);

CREATE TABLE Categorias (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_tipo INT NOT NULL,
    nome VARCHAR(50) NOT NULL, 
    cnh_exigida VARCHAR(5) NOT NULL, 
    FOREIGN KEY (id_tipo) REFERENCES Tipo_Veiculo(id)
);

CREATE TABLE Veiculos (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_categoria INT NOT NULL,
    nome VARCHAR(100) NOT NULL,
    marca VARCHAR(100) NOT NULL,
    cor VARCHAR(50) NOT NULL,
    ano SMALLINT NOT NULL CHECK (ano BETWEEN 1900 AND 2027),
    capacidade_passageiros INT NOT NULL,
    finalidade VARCHAR(50) NOT NULL,
    valor_diaria DECIMAL(10, 2) NOT NULL,
    placa VARCHAR(7) UNIQUE,

    status VARCHAR(20) NOT NULL DEFAULT "Disponivel",
    FOREIGN KEY (id_categoria) REFERENCES Categorias(id)
);

CREATE TABLE Clientes (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    contato VARCHAR(15) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    cnh CHAR(11) UNIQUE NOT NULL,
    categoria_habilitacao VARCHAR(5) NOT NULL
);

CREATE TABLE Veiculos (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_categoria INT NOT NULL,
    nome VARCHAR(100) NOT NULL,
    marca VARCHAR(100) NOT NULL,
    cor VARCHAR(50) NOT NULL,
    ano SMALLINT NOT NULL CHECK (ano BETWEEN 1900 AND 2027),
    capacidade_passageiros INT NOT NULL,
    finalidade VARCHAR(50) NOT NULL,
    valor_diaria DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT "Disponivel",
    placa VARCHAR(7) NOT NULL UNIQUE,
    FOREIGN KEY (id_categoria) REFERENCES Categorias(id)
);


DELIMITER //
CREATE TRIGGER tg_placa_insert
BEFORE INSERT ON Veiculos
FOR EACH ROW
BEGIN
    SET NEW.placa = UPPER(NEW.placa);
    IF NEW.placa NOT REGEXP "^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$" THEN
        SIGNAL SQLSTATE "45000" SET MESSAGE_TEXT = "Placa invalida! Use o padrao ABC1234 ou ABC1D23.";
    END IF;
END //

CREATE TRIGGER tg_placa_update
BEFORE UPDATE ON Veiculos
FOR EACH ROW
BEGIN
    SET NEW.placa = UPPER(NEW.placa);
    IF NEW.placa NOT REGEXP "^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$" THEN
        SIGNAL SQLSTATE "45000" SET MESSAGE_TEXT = "Placa invalida! Use o padrao ABC1234 ou ABC1D23.";
    END IF;
END //
DELIMITER ;


INSERT INTO Tipo_Veiculo (nome) VALUES 
("Carro"), 
("Moto"), 
("Caminhao"), 
("Onibus");

INSERT INTO Categorias (id_tipo, nome, cnh_exigida) VALUES 
(1, "Hatch", "B"),      
(1, "Sedan", "B"),       
(1, "SUV", "B"), 
(1,"Wagon", "B"),      
(2, "Street", "A"),     
(2, "Trail", "A"),     
(3, "Bau", "C"),        
(3, "Cacamba", "C"),    
(4, "Executivo", "D"),
(1,"Pickup", "B"),
(1,"Van", "B"),
(1,"Sport", "B"),
(1,"Convertible", "B");

INSERT INTO Veiculos (id_categoria, nome, marca, cor, ano, 
capacidade_passageiros, finalidade, valor_diaria, status) VALUES
(1, "Onix LT 1.0", "Chevrolet", "Prata", 2023, 5, "Urbano", 120.00, "Disponivel"),
(2, "Corolla XEi 2.0", "Toyota", "Preto", 2024, 5, "Viagem", 230.00, "Disponivel"),
(3, "Compass Longitude", "Jeep", "Branco", 2024, 5, "Viagem", 290.00, "Disponivel"),
(4, "CG 160 Titan", "Honda", "Vermelho", 2023, 2, "Urbano", 70.00, "Disponivel"),
(5, "XRE 300 Sahara", "Honda", "Cinza", 2024, 2, "Viagem", 110.00, "Disponivel"),
(6, "Accelo 1016 Bau", "Mercedes-Benz", "Branco", 2022, 3, "Carga", 450.00, "Disponivel"),
(7, "Cargo 2429 Cacamba", "Ford", "Prata", 2021, 3, "Carga", 520.00, "Alugado"),
(8, "Paradiso G8 1200", "Marcopolo", "Azul", 2023, 46, "Turismo", 980.00, "Disponivel"),
(9, "Hilux CD 4x4", "Toyota", "Prata", 2024, 5, "Off-Road", 380.00, "Disponivel", "PCK9D12"),
(10, "Master Minibus 16L", "Renault", "Branco", 2023, 16, "Turismo", 550.00, "Disponivel", "VAN4H88"),
(11, "Mustang GT Performance", "Ford", "Azul", 2024, 4, "Lazer", 790.00, "Disponivel", "SPT7K31"),
(12, "BMW Z4 sDrive30i", "BMW", "Vermelho", 2023, 2, "Lazer", 850.00, "Disponivel", "CNV5M90");
(13, "Golf Variant 1.4 TSI", "Volkswagen", "Cinza", 2019, 5, "Viagem", 210.00, "Disponivel", "WGN2J54");

INSERT INTO Clientes (nome, contato, email, cnh, categoria_habilitacao) VALUES
("Lucas Silva", "51999991111", "lucas@email.com", "12345678901", "AB"),
("Mariana Costa", "51988882222", "mariana@email.com", "98765432100", "B");