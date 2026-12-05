IF OBJECT_ID(N'dbo.whs_slot_create_request', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.whs_slot_create_request (
        actor_id nvarchar(50) NOT NULL,
        request_id varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
        signature nvarchar(max) NOT NULL,
        created_slots nvarchar(max) NOT NULL,
        CONSTRAINT PK_whs_slot_create_request PRIMARY KEY (actor_id, request_id)
    );
END;
