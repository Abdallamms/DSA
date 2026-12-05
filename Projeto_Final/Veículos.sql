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
    status VARCHAR(20) NOT NULL DEFAULT "Disponivel",
    placa VARCHAR(7) NOT NULL UNIQUE,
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

<<<<<<< HEAD
=======
CREATE TABLE Locacoes (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    id_cliente INT NOT NULL,
    id_veiculo INT NOT NULL,
    data_retirada DATE NOT NULL,
    data_devolucao DATE NOT NULL,
    valor_total DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (id_cliente) REFERENCES Clientes(id),
    FOREIGN KEY (id_veiculo) REFERENCES Veiculos(id)
);


>>>>>>> cdc569f (métodos de locações, sisteme de recomendação)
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

<<<<<<< HEAD
=======

>>>>>>> cdc569f (métodos de locações, sisteme de recomendação)
INSERT INTO Categorias (id_tipo, nome, cnh_exigida) VALUES /*Números que correpondentes a cada categoria comentado abaixo*/
(1, "Hatch", "B"),  /*1*/      
(1, "Sedan", "B"),  /*2*/      
(1, "SUV", "B"),    /*3*/
(1, "Wagon", "B"),  /*4*/    
(2, "Street", "A"), /*5*/   
(2, "Trail", "A"),  /*6*/   
(3, "Bau", "C"),    /*7*/
(3, "Cacamba", "C"), /*8*/
(4, "Executivo", "D"),/*9*/
(1, "Pickup", "B"),   /*10*/
(1, "Van", "B"),     /*11*/
(1, "Sport", "B"),   /*12*/
(1, "Convertible", "B");  /*13*/

INSERT INTO Veiculos (id_categoria, nome, marca, cor, ano, 
capacidade_passageiros, finalidade, valor_diaria, status, placa) VALUES
(1, "Onix LT 1.0", "Chevrolet", "Prata", 2023, 5, "Urbano", 120.00, "Disponivel", "PRT6L75"),
(2, "Corolla XEi 2.0", "Toyota", "Preto", 2024, 5, "Viagem", 230.00, "Disponivel", "MAD3F18"),
(3, "Compass Longitude", "Jeep", "Branco", 2024, 5, "Viagem", 290.00, "Disponivel", "PTQ6V72"),
(5, "CG 160 Titan", "Honda", "Vermelho", 2023, 2, "Urbano", 70.00, "Disponivel", "GHQ3L16"),
(5, "XRE 300 Sahara", "Honda", "Cinza", 2024, 2, "Viagem", 110.00, "Disponivel", "KAQ2P61"),
(7, "Accelo 1016 Bau", "Mercedes-Benz", "Branco", 2022, 3, "Carga", 450.00, "Disponivel", "WTR2N73"),
(8, "Cargo 2429 Cacamba", "Ford", "Prata", 2021, 3, "Carga", 520.00, "Alugado", "MQA8U19"),
(9, "Paradiso G8 1200", "Marcopolo", "Azul", 2023, 46, "Turismo", 980.00, "Disponivel" , "FAZ4F12"),
(10, "Hilux CD 4x4", "Toyota", "Prata", 2024, 5, "Off-Road", 380.00, "Disponivel", "PCK9D12"),
(11, "Master Minibus 16L", "Renault", "Branco", 2023, 16, "Turismo", 550.00, "Disponivel", "VAN4H88"),
(12, "Mustang GT Performance", "Ford", "Azul", 2024, 4, "Lazer", 790.00, "Disponivel", "SPT7K31"),
(12, "BMW Z4 sDrive30i", "BMW", "Vermelho", 2023, 2, "Lazer", 850.00, "Disponivel", "CNV5M90"),
(13, "Golf Variant 1.4 TSI", "Volkswagen", "Cinza", 2019, 5, "Viagem", 210.00, "Disponivel", "WGN2J54"),
(10, "Fiat Toro Freedom 1.8 16V Flex AT6 4x2", "Fiat", "Preto", 2017, 5, "Viagem", 350.00, "Em Manutenção", "ELR5P29"),
(6, "CRF 250F", "Honda", "Vermelha", 2020, 2,"Trilha", 80.00, "Disponivel","PTW3P12"),
(11, "Mercedes-Benz Sprinter 417", "Mercedes", "Branco", 2023, 20, "Viagem", 600.00, "Disponivel", "SFQ4579");

INSERT INTO Clientes (nome, contato, email, cnh, categoria_habilitacao) VALUES
("Lucas Silva", "51999991111", "lucas@email.com", "12345678901", "AB"),
("Mariana Costa", "51988882222", "mariana@email.com", "98765432100", "B"),
("João dos Santos", "51991046285", "joao@gmail.com", "38103718410", "C"),
("Pedro Machado", "51942501842", "pedro@gmail.com", "94201837473", "D"),
("Marta Marques", "51973982176", "martam@gmail.com", "32789170942", "A"),
("Willian Fagundes", "51943083727", "wfagun@gamil.com", "23784087275", "AB"),
("Marta Pereira", "51935674281", "mpre@gmail.com", "34589002716", "B"),
("Fátima Bernardes","51976269502", "ftb@gmail.com", "32784012865", "C"),
("Samuel Silva", "51979127036", "sasi@gmail.com", "23457683020", "B"),
("Renan Pereira", "51924568037", "rp@gmail.com", "12458438194", "D"),
("Ronaldo Lopes", "51978582072", "rls@gmail.com", "23109639401", "A"),
("Miguel Silva", "51943758317", "mab@gmail.com", "37829591740", "AB");