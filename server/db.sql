create table users (
   id             integer primary key,
   username       text unique,
   name           text,
   passwordhash   text
);

create table cards (
   id           integer primary key,
   name         text,
   imagepath    text,
   badluckindex real
);

create table games (
   id        integer primary key,
   userid    integer,
   outcome   text,
   starttime text,
   endtime   text,
   foreign key ( userid )
      references users ( id )
);

create table game_cards (
   id     integer primary key,
   gameid integer,
   cardid integer,
   round  integer,
   won    integer,
   foreign key ( gameid )
      references games ( id ),
   foreign key ( cardid )
      references cards ( id )
);
