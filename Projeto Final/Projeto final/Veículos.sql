create database Concenssionária;

create table Motos(
    nome int primary key not null,
    id primary key not null,
    marca  int primary key not null,
    categorias  int primary key not null,
    ano  number (4) primary key not null
);
create table Carros(
    nome int primary key not null,
    id primary key not null,
    marca  int primary key not null,
    categorias  int primary key not null,
    ano  number (4) primary key not null
);
create table Caminhão(
    nome int primary key not null,
    id primary key not null,
    marca  int primary key not null,
    categorias  int primary key not null,
    ano  number (4) not null

);
create table Clientes(
    nome int primary key not null,
    id primary key not null,
    contato  number (11) not null,
    email int primary key not null,
);

